from playwright.sync_api import sync_playwright
import time


def performance_report(url):

    with sync_playwright() as p:

        browser = p.chromium.launch(
            headless=True
        )

        page = browser.new_page()

        start = time.time()

        response = page.goto(
            url,
            wait_until="domcontentloaded",
            timeout=120000
        )

        load_time = round(
            time.time() - start,
            2
        )

        response_time_ms = round(
            load_time * 1000
        )

        status_code = (
            response.status
            if response
            else None
        )

        page_size_kb = round(
            len(page.content()) / 1024,
            2
        )

        resources = page.evaluate(
            """
            () => performance
                .getEntriesByType('resource')
                .length
            """
        )

        timing = page.evaluate(
            """
            () => {
              const nav = performance.getEntriesByType('navigation')[0];
              if (!nav) return {};

              return {
                dom_content_loaded_ms: Math.round(nav.domContentLoadedEventEnd),
                load_event_ms: Math.round(nav.loadEventEnd),
                response_start_ms: Math.round(nav.responseStart),
                response_end_ms: Math.round(nav.responseEnd)
              };
            }
            """
        )

        if load_time < 2:
            grade = "A"

        elif load_time < 4:
            grade = "B"

        elif load_time < 8:
            grade = "C"

        else:
            grade = "D"

        status = (
            "FAST"
            if load_time < 4
            else "SLOW"
        )

        browser.close()

        return {
            "url": url,

            "page_load_time":
                load_time,

            "response_time_ms":
                response_time_ms,

            "status_code":
                status_code,

            "timing":
                timing,

            "page_size_kb":
                page_size_kb,

            "resources":
                resources,

            "performance_grade":
                grade,

            "status":
                status
        }
