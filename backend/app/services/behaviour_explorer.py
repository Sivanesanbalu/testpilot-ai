from playwright.sync_api import sync_playwright


def explore_behaviour(url: str):

    results = []

    with sync_playwright() as p:

        browser = p.chromium.launch(headless=True)

        page = browser.new_page()

        page.goto(
            url,
            wait_until="networkidle",
            timeout=30000
        )

        buttons = page.locator("button").all()[:15]

        for btn in buttons:

            try:

                text = btn.inner_text().strip()

                if not text:
                    continue

                before_dom = len(page.content())

                btn.hover(timeout=3000)

                page.wait_for_timeout(1000)

                after_dom = len(page.content())

                result = "No Change"

                if after_dom != before_dom:
                    result = "UI Changed"

                results.append({
                    "element": text,
                    "action": "hover",
                    "result": result
                })

            except Exception as e:

                results.append({
                    "element": text if 'text' in locals() else "Unknown",
                    "action": "hover",
                    "result": "Error",
                    "error": str(e)
                })

        browser.close()

    return {
        "url": url,
        "total_behaviours": len(results),
        "behaviours": results
    }