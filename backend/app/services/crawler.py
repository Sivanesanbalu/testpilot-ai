from playwright.sync_api import sync_playwright

def scan_website(url: str):

    with sync_playwright() as p:

        browser = p.chromium.launch(headless=True)

        page = browser.new_page()

        page.goto(
            url,
            wait_until="networkidle",
            timeout=30000
        )

        title = page.title()

        buttons = page.locator("button").count()

        links = page.locator("a").count()

        inputs = page.locator("input").count()

        forms = page.locator("form").count()

        input_fields = page.locator(
            "input:not([type='hidden'])"
        ).evaluate_all(
            """
            elements => elements.map(el => ({
                name: el.name,
                type: el.type,
                placeholder: el.placeholder
            }))
            """
        )

        button_details = page.locator(
            "button, input[type='submit']"
        ).evaluate_all(
            """
            elements => elements.map(el => ({
                text: el.innerText || el.value || '',
                type: el.type || 'button'
            }))
            """
        )

        form_details = page.locator(
            "form"
        ).evaluate_all(
            """
            elements => elements.map(el => ({
                action: el.action,
                method: el.method
            }))
            """
        )

        page_links = page.locator("a").evaluate_all(
            """
            elements => elements.map(el => ({
                text: el.innerText,
                href: el.href
            }))
            """
        )

        browser.close()

        return {
            "title": title,
            "buttons": buttons,
            "links": links,
            "inputs": inputs,
            "forms": forms,
            "input_fields": input_fields,
            "button_details": button_details,
            "form_details": form_details,
            "page_links": page_links[:20]
        }