from playwright.sync_api import sync_playwright
import uuid
import os


def capture_screenshot(url):

    os.makedirs(
        "screenshots",
        exist_ok=True
    )

    filename = (
        f"screenshots/{uuid.uuid4()}.png"
    )

    with sync_playwright() as p:

        browser = p.chromium.launch(
            headless=True
        )

        page = browser.new_page()

        page.goto(
            url,
            wait_until="networkidle",
            timeout=60000
        )

        page.screenshot(
            path=filename,
            full_page=True
        )

        browser.close()

    return {
        "url": url,

        "screenshot":
            filename.split("/")[-1],

        "path":
            f"http://localhost:8000/{filename}",

        "status":
            "captured"
    }