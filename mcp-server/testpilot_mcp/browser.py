"""Browser work: explore a site, audit it, and run test cases. No AI in here."""
from __future__ import annotations

import os
import re
import time
from contextlib import asynccontextmanager
from datetime import datetime
from pathlib import Path
from urllib.parse import urldefrag, urljoin, urlparse

from playwright.async_api import Error as PlaywrightError
from playwright.async_api import async_playwright, expect

SECRET_PREFIX = "TESTPILOT_SECRET_"
STEP_ACTIONS = {
    "goto", "fill", "click", "press", "select", "check", "uncheck", "wait",
    "expect_text", "expect_visible", "expect_hidden", "expect_url", "expect_title",
}


def output_dir() -> Path:
    path = Path(os.getenv("TESTPILOT_OUTPUT", "testpilot-reports")).expanduser().resolve()
    path.mkdir(parents=True, exist_ok=True)
    return path


def check_url(url: str) -> str:
    if "://" not in url:
        url = "https://" + url
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise ValueError(f"Only http(s) URLs can be tested, got: {url}")
    return url


def origin(url: str) -> tuple[str, str]:
    parsed = urlparse(url)
    return parsed.scheme, parsed.netloc


@asynccontextmanager
async def browser_context(mobile: bool = False):
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=os.getenv("TESTPILOT_HEADED") != "1")
        options = dict(p.devices["iPhone 13"]) if mobile else {"viewport": {"width": 1366, "height": 800}}
        options.pop("default_browser_type", None)
        context = await browser.new_context(**options)
        context.set_default_timeout(8000)
        try:
            yield context
        finally:
            await browser.close()


def watch(page) -> dict:
    """Collect console errors and failed requests while a page is used."""
    seen = {"console": [], "network": []}
    page.on("console", lambda m: m.type == "error" and seen["console"].append(m.text[:300]))
    page.on("pageerror", lambda e: seen["console"].append(str(e)[:300]))
    page.on("response", lambda r: r.status >= 400 and seen["network"].append(f"{r.status} {r.url[:200]}"))
    return seen


async def settle(page) -> None:
    try:
        await page.wait_for_load_state("networkidle", timeout=4000)
    except PlaywrightError:
        pass  # pages with polling never go idle


PAGE_FACTS = """() => {
  const sel = el => {
    const q = CSS.escape;
    if (el.dataset.testid) return `[data-testid="${el.dataset.testid}"]`;
    if (el.id) return '#' + q(el.id);
    if (el.name) return `${el.tagName.toLowerCase()}[name="${el.name}"]`;
    const text = (el.innerText || el.value || '').trim();
    if (['BUTTON','A'].includes(el.tagName) && text) return `${el.tagName.toLowerCase()}:has-text("${text.slice(0,40).replace(/"/g,'\\\\"')}")`;
    const path = [];
    for (let n = el; n && n !== document.body; n = n.parentElement)
      path.unshift(`${n.tagName.toLowerCase()}:nth-of-type(${[...n.parentElement.children].filter(c => c.tagName === n.tagName).indexOf(n) + 1})`);
    return 'body > ' + path.join(' > ');
  };
  const label = el => (el.labels?.[0]?.innerText || el.getAttribute('aria-label') || el.placeholder || '').trim();
  const visible = el => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  const all = q => [...document.querySelectorAll(q)];
  return {
    title: document.title,
    headings: all('h1,h2').filter(visible).map(h => h.innerText.trim()).slice(0, 10),
    fields: all('input:not([type=hidden]),select,textarea').filter(visible).slice(0, 40).map(el => ({
      selector: sel(el), type: el.type, label: label(el), required: el.required,
      maxlength: el.maxLength > 0 ? el.maxLength : null, pattern: el.pattern || null })),
    buttons: all('button,[role=button],input[type=submit]').filter(visible).slice(0, 30)
      .map(el => ({ selector: sel(el), text: (el.innerText || el.value || el.getAttribute('aria-label') || '').trim() })),
    links: all('a[href]').map(a => a.href),
  };
}"""


async def explore(url: str, max_pages: int = 5) -> dict:
    """Visit up to max_pages same-origin pages (GET only) and describe what can be tested."""
    url = check_url(url)
    max_pages = max(1, min(max_pages, 25))
    queue, seen, pages = [urldefrag(url)[0]], set(), []
    async with browser_context() as context:
        while queue and len(pages) < max_pages:
            target = queue.pop(0)
            if target in seen:
                continue
            seen.add(target)
            page = await context.new_page()
            problems = watch(page)
            try:
                await page.goto(target, wait_until="domcontentloaded", timeout=20000)
                await settle(page)
                if not pages:
                    url = page.url  # follow an initial redirect such as apex to www
                elif origin(page.url) != origin(url):
                    continue
                facts = await page.evaluate(PAGE_FACTS)
                for link in facts.pop("links"):
                    link = urldefrag(link)[0]
                    if origin(link) == origin(url) and not re.search(r"logout|signout|delete|unsubscribe", link, re.I):
                        queue.append(link)
                pages.append({"url": page.url, **facts,
                              "console_errors": problems["console"][:10], "failed_requests": problems["network"][:10]})
            except PlaywrightError as error:
                pages.append({"url": target, "error": str(error).splitlines()[0]})
            finally:
                await page.close()
    return {"start_url": url, "pages": pages}


AUDIT_FACTS = """() => {
  const all = q => [...document.querySelectorAll(q)];
  const nav = performance.getEntriesByType('navigation')[0] || {};
  const fcp = performance.getEntriesByName('first-contentful-paint')[0];
  const resources = performance.getEntriesByType('resource');
  const named = el => (el.innerText || '').trim() || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')
    || el.title || el.querySelector('img[alt]:not([alt=""]),svg title') || el.value;
  return {
    title: document.title.trim(),
    lang: document.documentElement.lang,
    description: document.querySelector('meta[name=description]')?.content || '',
    viewport: !!document.querySelector('meta[name=viewport]'),
    h1: all('h1').length,
    noAlt: all('img:not([alt])').length,
    noLabel: all('input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea')
      .filter(el => !(el.labels?.length || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.title)).length,
    noName: all('button,a[href]').filter(el => !named(el)).length,
    dupIds: all('[id]').map(e => e.id).filter((id, i, a) => a.indexOf(id) !== i).length,
    loadMs: Math.round(nav.loadEventEnd || 0),
    fcpMs: fcp ? Math.round(fcp.startTime) : 0,
    requests: resources.length + 1,
    kb: Math.round((resources.reduce((s, r) => s + (r.transferSize || 0), nav.transferSize || 0)) / 1024),
    links: all('a[href]').map(a => a.href),
  };
}"""


async def audit(url: str, max_pages: int = 3) -> dict:
    """Automatic checks: performance, accessibility, SEO, security headers, links, errors, mobile."""
    url = check_url(url)
    site = await explore(url, max_pages)
    url = site["start_url"]
    checks: list[dict] = []
    links: set[str] = set()

    def add(category, name, ok, detail, page_url, severity="medium"):
        checks.append({"category": category, "name": name, "status": "passed" if ok else "failed",
                       "detail": detail, "page": page_url, "severity": severity})

    async with browser_context() as context:
        for entry in site["pages"]:
            target = entry["url"]
            page = await context.new_page()
            problems = watch(page)
            try:
                response = await page.goto(target, wait_until="load", timeout=30000)
                await settle(page)
                f = await page.evaluate(AUDIT_FACTS)
            except PlaywrightError as error:
                add("functional", "Page loads", False, str(error).splitlines()[0], target, "critical")
                await page.close()
                continue
            status = response.status if response else 0
            add("functional", "Page loads", status < 400, f"HTTP {status}", target, "critical")
            add("functional", "No JavaScript errors", not problems["console"], "; ".join(problems["console"][:3]) or "none", target, "high")
            add("functional", "No failed requests", not problems["network"], "; ".join(problems["network"][:3]) or "none", target, "high")
            add("performance", "Load time under 3 s", f["loadMs"] < 3000, f"{f['loadMs']} ms", target)
            add("performance", "First paint under 1.8 s", 0 < f["fcpMs"] < 1800, f"{f['fcpMs']} ms" if f["fcpMs"] else "not measured", target)
            add("performance", "Page weight under 2 MB", f["kb"] < 2048, f"{f['kb']} KB in {f['requests']} requests", target, "low")
            add("accessibility", "Images have alt text", not f["noAlt"], f"{f['noAlt']} without alt", target)
            add("accessibility", "Form fields have labels", not f["noLabel"], f"{f['noLabel']} unlabelled", target, "high")
            add("accessibility", "Buttons and links have names", not f["noName"], f"{f['noName']} unnamed", target)
            add("accessibility", "Page language set", bool(f["lang"]), f["lang"] or "missing <html lang>", target, "low")
            add("accessibility", "Unique element ids", not f["dupIds"], f"{f['dupIds']} duplicates", target, "low")
            add("seo", "Has a title", bool(f["title"]), f["title"] or "missing", target)
            add("seo", "Has a meta description", bool(f["description"]), "present" if f["description"] else "missing", target, "low")
            add("seo", "Exactly one H1", f["h1"] == 1, f"{f['h1']} found", target, "low")
            if target == site["pages"][0]["url"] and response:
                headers = await response.all_headers()
                https = target.startswith("https://")
                add("security", "Served over HTTPS", https, target, target, "critical")
                if https:
                    add("security", "Strict-Transport-Security", "strict-transport-security" in headers, "header check", target)
                csp = headers.get("content-security-policy", "")
                add("security", "Content-Security-Policy", bool(csp), "header check", target)
                add("security", "X-Content-Type-Options", headers.get("x-content-type-options") == "nosniff", "header check", target, "low")
                add("security", "Clickjacking protection", "x-frame-options" in headers or "frame-ancestors" in csp, "header check", target)
                weak = [c["name"] for c in await context.cookies() if not c["httpOnly"] and re.search(r"sess|token|auth", c["name"], re.I)]
                add("security", "Session cookies are HttpOnly", not weak, ", ".join(weak) or "ok", target, "high")
            links.update(urldefrag(link)[0] for link in f["links"] if link.startswith("http"))
            await page.close()

        broken = []
        for link in sorted(links)[:60]:
            if origin(link) != origin(url) or re.search(r"logout|signout|delete|unsubscribe", link, re.I):
                continue
            try:
                reply = await context.request.get(link, timeout=10000)
                if reply.status >= 400:
                    broken.append(f"{reply.status} {link}")
            except PlaywrightError:
                broken.append(f"unreachable {link}")
        add("functional", "No broken internal links", not broken, "; ".join(broken[:8]) or "none", url, "high")

    async with browser_context(mobile=True) as context:
        page = await context.new_page()
        try:
            await page.goto(url, wait_until="load", timeout=30000)
            await settle(page)
            over = await page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            meta = await page.evaluate("!!document.querySelector('meta[name=viewport]')")
            add("mobile", "Has viewport meta tag", meta, "present" if meta else "missing", url, "high")
            add("mobile", "No sideways scrolling", over <= 1, f"{over}px overflow", url)
        except PlaywrightError as error:
            add("mobile", "Loads on a phone", False, str(error).splitlines()[0], url, "high")

    return {"kind": "audit", "url": url, "checks": checks}


def resolve_value(value: str) -> str:
    """${NAME} reads TESTPILOT_SECRET_NAME. Only that prefix, so a test can never read other env vars."""
    def lookup(match):
        name = SECRET_PREFIX + match.group(1)
        if name not in os.environ:
            raise ValueError(f"Environment variable {name} is not set")
        return os.environ[name]
    return re.sub(r"\$\{([A-Z0-9_]+)\}", lookup, value)


def validate_cases(cases: list[dict]) -> None:
    if not cases:
        raise ValueError("No test cases given")
    for number, case in enumerate(cases, 1):
        if not case.get("title") or not case.get("steps"):
            raise ValueError(f"Test case {number} needs a 'title' and 'steps'")
        for step in case["steps"]:
            if step.get("action") not in STEP_ACTIONS:
                raise ValueError(f"Unknown action {step.get('action')!r}. Use one of: {', '.join(sorted(STEP_ACTIONS))}")
        if not any(s["action"].startswith("expect_") for s in case["steps"]):
            raise ValueError(f"Test case {number} has no expect_ step, so it cannot fail meaningfully")


async def run_step(page, base: str, step: dict) -> None:
    action, target, value = step["action"], step.get("target", ""), str(step.get("value", ""))
    if action == "goto":
        await page.goto(check_url(urljoin(base, value or target or base)), wait_until="domcontentloaded", timeout=20000)
        await settle(page)
        return
    if action == "wait":
        await page.wait_for_timeout(min(int(value or 500), 10000))
        return
    if action == "expect_url":
        await expect(page).to_have_url(re.compile(re.escape(value)), timeout=8000)
        return
    if action == "expect_title":
        await expect(page).to_have_title(re.compile(re.escape(value), re.I), timeout=8000)
        return
    if action == "expect_text":
        await expect(page.locator(target or "body")).to_contain_text(value, ignore_case=True, timeout=8000)
        return
    if not target:
        raise ValueError(f"'{action}' needs a target selector")
    element = page.locator(target).first
    if action == "expect_visible":
        await expect(element).to_be_visible(timeout=8000)
    elif action == "expect_hidden":
        await expect(element).to_be_hidden(timeout=8000)
    elif action == "fill":
        if "${" in value and origin(page.url) != origin(base):
            raise ValueError("Refusing to type a secret on a different site than the one under test")
        await element.fill(resolve_value(value))
    elif action == "click":
        await element.click()
        await settle(page)
    elif action == "press":
        await element.press(value or "Enter")
        await settle(page)
    elif action == "select":
        await element.select_option(value)
    elif action == "check":
        await element.check()
    elif action == "uncheck":
        await element.uncheck()


async def run_cases(url: str, cases: list[dict]) -> dict:
    """Each case runs in a fresh browser context, so cases cannot affect each other."""
    url = check_url(url)
    validate_cases(cases)
    shots = output_dir() / "screenshots"
    shots.mkdir(exist_ok=True)
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
    results = []
    for number, case in enumerate(cases, 1):
        mobile = case.get("device") == "mobile"
        started = time.perf_counter()
        result = {"id": case.get("id") or f"TC{number:03}", "title": case["title"],
                  "type": case.get("type", "functional"), "priority": case.get("priority", "medium"),
                  "device": "mobile" if mobile else "desktop", "steps": case["steps"], "status": "passed"}
        async with browser_context(mobile) as context:
            page = await context.new_page()
            problems = watch(page)
            index, step = 0, {}
            try:
                if case["steps"][0]["action"] != "goto":
                    await run_step(page, url, {"action": "goto"})
                for index, step in enumerate(case["steps"], 1):
                    await run_step(page, url, step)
            except (PlaywrightError, AssertionError, ValueError) as error:
                # A missed expectation is a bug in the site; anything else means the test could not run.
                result["status"] = "failed" if isinstance(error, AssertionError) else "blocked"
                lines = [line.strip() for line in str(error).split("Call log:")[0].splitlines() if line.strip()]
                result["error"] = f"Step {index} ({step.get('action', 'goto')}): " + " | ".join(lines[:3])[:400]
                try:
                    shot = shots / f"{stamp}-{number:03}.png"
                    await page.screenshot(path=shot)
                    result["screenshot"] = f"screenshots/{shot.name}"
                except PlaywrightError:
                    pass
            result["console_errors"] = problems["console"][:5]
        result["seconds"] = round(time.perf_counter() - started, 2)
        results.append(result)
    return {"kind": "tests", "url": url, "results": results}
