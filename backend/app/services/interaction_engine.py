from playwright.sync_api import sync_playwright
import os

def interaction_explore(url):

    results = []

    console_errors = []

    failed_requests = []

    os.makedirs(
        "screenshots",
        exist_ok=True
    )

    with sync_playwright() as p:

        browser = p.chromium.launch(
            headless=True
        )

        page = browser.new_page()

        page.on(
            "console",
            lambda msg:
            console_errors.append(msg.text)
            if msg.type == "error"
            else None
        )

        page.on(
            "requestfailed",
            lambda req:
            failed_requests.append(req.url)
        )

        page.goto(
            url,
            wait_until="networkidle",
            timeout=30000
        )

        buttons = page.locator(
            "button"
        ).all()[:15]

        for btn in buttons:

            try:

                if not btn.is_visible():
                    continue

                text = btn.inner_text().strip()

                if not text:
                    continue

                safe_name = (
                    text.replace(" ", "_")
                    .replace("/", "_")
                    .replace("\\", "_")
                )

                old_url = page.url

                before_links = page.locator(
                    "a:visible"
                ).count()

                before_menus = page.locator(
                    "[role='menu']"
                ).count()

                before_dialogs = page.locator(
                    "[role='dialog']"
                ).count()

                page.screenshot(
                    path=f"screenshots/{safe_name}_before.png"
                )

                btn.click(timeout=3000)

                page.wait_for_timeout(1000)

                page.screenshot(
                    path=f"screenshots/{safe_name}_after.png"
                )

                new_url = page.url

                after_links = page.locator(
                    "a:visible"
                ).count()

                after_menus = page.locator(
                    "[role='menu']"
                ).count()

                after_dialogs = page.locator(
                    "[role='dialog']"
                ).count()

                result = "No Change"

                if old_url != new_url:

                    result = "Page Navigation"

                elif after_menus > before_menus:

                    result = "Menu Opened"

                elif after_dialogs > before_dialogs:

                    result = "Modal Opened"

                elif after_links > before_links:

                    result = "Dropdown/Open Section"

                results.append({
                    "element": text,
                    "action": "click",
                    "result": result,
                    "old_url": old_url,
                    "new_url": new_url,
                    "before_screenshot":
                        f"{safe_name}_before.png",
                    "after_screenshot":
                        f"{safe_name}_after.png"
                })

            except Exception as e:

                results.append({
                    "element":
                        text if "text" in locals()
                        else "Unknown",
                    "action": "click",
                    "result": "Error",
                    "error": str(e)
                })

        browser.close()

    return {
        "url": url,
        "total_interactions": len(results),
        "console_errors": console_errors,
        "failed_requests": failed_requests,
        "interactions": results
    }