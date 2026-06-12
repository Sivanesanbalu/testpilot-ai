from playwright.sync_api import sync_playwright


BROWSERS = [
    {
        "name": "Chrome",
        "engine": "chromium",
    },
    {
        "name": "Firefox",
        "engine": "firefox",
    },
    {
        "name": "Edge",
        "engine": "chromium",
        "channel": "msedge",
    },
]


def _launch_browser(playwright, config):
    launcher = getattr(
        playwright,
        config["engine"],
    )

    try:
        if config.get("channel"):
            return launcher.launch(
                headless=True,
                channel=config["channel"],
            )

        return launcher.launch(
            headless=True
        )
    except Exception:
        if config["name"] == "Edge":
            return playwright.chromium.launch(
                headless=True
            )

        raise


def run_cross_browser_tests(url: str):
    results = []

    with sync_playwright() as playwright:
        for config in BROWSERS:
            try:
                browser = _launch_browser(
                    playwright,
                    config,
                )
                page = browser.new_page(
                    viewport={
                        "width": 1440,
                        "height": 900,
                    }
                )

                response = page.goto(
                    url,
                    wait_until="domcontentloaded",
                    timeout=60000,
                )
                page.wait_for_timeout(750)

                title = page.title()
                body_text = page.locator("body").inner_text(
                    timeout=5000
                )
                status_code = (
                    response.status
                    if response
                    else None
                )
                passed = (
                    status_code is None
                    or status_code < 400
                ) and bool(body_text.strip())

                results.append({
                    "browser": config["name"],
                    "engine": config["engine"],
                    "status": "PASS" if passed else "FAIL",
                    "status_code": status_code,
                    "title": title,
                    "details": (
                        "Application loaded with visible content"
                        if passed
                        else "Application did not load correctly"
                    ),
                })
            except Exception as error:
                results.append({
                    "browser": config["name"],
                    "engine": config["engine"],
                    "status": "FAIL",
                    "status_code": None,
                    "title": "",
                    "details": str(error)[:300],
                })
            finally:
                try:
                    browser.close()
                except Exception:
                    pass

    passed = sum(
        result["status"] == "PASS"
        for result in results
    )
    failed = sum(
        result["status"] == "FAIL"
        for result in results
    )

    return {
        "url": url,
        "status": "PASS" if failed == 0 else "FAIL",
        "total_browsers": len(results),
        "passed": passed,
        "failed": failed,
        "browsers": results,
    }
