from playwright.sync_api import sync_playwright
from urllib.parse import urlparse

def crawl_website(start_url: str, max_pages=20):

    visited = set()
    queue = [start_url]

    pages = []

    domain = urlparse(start_url).netloc

    with sync_playwright() as p:

        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        while queue and len(visited) < max_pages:

            current_url = queue.pop(0)

            if current_url in visited:
                continue

            try:

                page.goto(
                    current_url,
                    wait_until="networkidle",
                    timeout=30000
                )

                visited.add(current_url)

                title = page.title()

                links = page.locator("a").evaluate_all(
                    """
                    elements => elements.map(el => el.href)
                    """
                )

                pages.append({
                    "url": current_url,
                    "title": title,
                    "links_found": len(links)
                })

                for link in links:

                    if not link:
                        continue

                    if urlparse(link).netloc != domain:
                        continue

                    if link not in visited:
                        queue.append(link)

            except Exception:
                pass

        browser.close()

    return {
        "total_pages": len(pages),
        "pages": pages
    }