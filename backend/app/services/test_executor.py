from playwright.sync_api import sync_playwright

def test_login():

    with sync_playwright() as p:

        browser = p.chromium.launch(
            headless=False
        )

        page = browser.new_page()

        page.goto(
            "https://www.saucedemo.com"
        )

        page.fill(
            "input[name='user-name']",
            "standard_user"
        )

        page.fill(
            "input[name='password']",
            "secret_sauce"
        )

        page.click(
            "input[name='login-button']"
        )

        page.wait_for_timeout(3000)

        result = {
            "title": page.title(),
            "current_url": page.url,
            "success": "inventory" in page.url
        }

        browser.close()

        return result