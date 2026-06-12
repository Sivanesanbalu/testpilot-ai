from playwright.sync_api import sync_playwright

def accessibility_check(url):

    issues = []

    with sync_playwright() as p:

        browser = p.chromium.launch(headless=True)

        page = browser.new_page()

        page.goto(
            url,
            wait_until="networkidle"
        )

        # Missing alt text
        images = page.locator("img").all()

        for img in images:

            alt = img.get_attribute("alt")

            if not alt:

                issues.append({
                    "severity": "High",
                    "type": "Missing Alt Text"
                })

        # Empty buttons
        buttons = page.locator("button").all()

        for btn in buttons:

            text = btn.inner_text().strip()

            if not text:

                issues.append({
                    "severity": "Medium",
                    "type": "Empty Button"
                })

        # Inputs without labels
        inputs = page.locator("input").all()

        for inp in inputs:

            name = inp.get_attribute("name")

            if not name:

                issues.append({
                    "severity": "Medium",
                    "type": "Unnamed Input"
                })

        browser.close()

    return {
        "total_issues": len(issues),
        "issues": issues
    }