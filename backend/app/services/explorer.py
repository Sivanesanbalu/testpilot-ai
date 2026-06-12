from playwright.sync_api import sync_playwright


def explore_website(url: str):

    with sync_playwright() as p:

        browser = p.chromium.launch(
            headless=True
        )

        page = browser.new_page()

        try:

            page.goto(
                url,
                wait_until="domcontentloaded",
                timeout=120000
            )

        except Exception as e:

            print(
                f"Navigation Error: {e}"
            )

        title = page.title()

        headings = page.locator(
            "h1,h2,h3"
        ).all_inner_texts()

        paragraphs = page.locator(
            "p"
        ).all_inner_texts()

        body_text = page.locator(
            "body"
        ).inner_text()

        links = page.locator(
            "a"
        ).evaluate_all(
            """
            elements => elements.map(el => ({
                text: el.innerText,
                href: el.href
            }))
            """
        )

        buttons = page.locator(
            "button, input[type='submit']"
        ).evaluate_all(
            """
            elements => elements.map(el => ({
                text: el.innerText || el.value || '',
                type: el.type || 'button'
            }))
            """
        )

        forms = page.locator(
            "form"
        ).count()

        inputs = page.locator(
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

        meta_description = page.locator(
            "meta[name='description']"
        ).get_attribute("content")

        browser.close()

        return {

            "title":
                title,

            "meta_description":
                meta_description or "",

            "headings":
                headings[:20],

            "paragraphs":
                paragraphs[:20],

            "content":
                body_text[:5000],

            "total_links":
                len(links),

            "total_buttons":
                len(buttons),

            "total_forms":
                forms,

            "total_inputs":
                len(inputs),

            "links":
                links[:20],

            "buttons":
                buttons[:20],

            "inputs":
                inputs[:20]
        }