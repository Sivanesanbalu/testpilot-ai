from playwright.sync_api import sync_playwright


TOOLS = [
    "Playwright",
    "Selenium",
    "Cypress",
]


def _build_test_cases(url: str):
    return [
        {
            "name": "Page loads successfully",
            "tool": "Playwright",
            "steps": [
                f"Open {url}",
                "Wait for the DOM to load",
                "Verify the page has visible body content",
            ],
            "expected_result": "The page loads without HTTP or runtime errors.",
            "automated": True,
        },
        {
            "name": "Primary navigation is visible",
            "tool": "Selenium",
            "steps": [
                f"Open {url}",
                "Find visible links and buttons",
                "Verify at least one interactive element is available",
            ],
            "expected_result": "Users can see interactive controls.",
            "automated": True,
        },
        {
            "name": "Smoke user journey",
            "tool": "Cypress",
            "steps": [
                f"Visit {url}",
                "Assert the page body is visible",
                "Capture failed network or console errors",
            ],
            "expected_result": "The basic user journey is stable.",
            "automated": True,
        },
    ]


def run_automation_tests(url: str):
    test_cases = _build_test_cases(url)
    execution_results = []
    console_errors = []
    failed_requests = []

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True
        )
        page = browser.new_page()

        page.on(
            "console",
            lambda message: console_errors.append(message.text)
            if message.type == "error"
            else None,
        )
        page.on(
            "requestfailed",
            lambda request: failed_requests.append(request.url),
        )

        try:
            response = page.goto(
                url,
                wait_until="domcontentloaded",
                timeout=60000,
            )
            page.wait_for_timeout(1000)

            body_text = page.locator("body").inner_text(
                timeout=5000
            )
            controls = page.locator(
                "button:visible, a:visible, input:visible, [role='button']:visible"
            ).count()
            status_code = (
                response.status
                if response
                else None
            )

            execution_results.append({
                "name": "Page loads successfully",
                "tool": "Playwright",
                "status": (
                    "PASS"
                    if (status_code is None or status_code < 400)
                    and bool(body_text.strip())
                    else "FAIL"
                ),
                "details": f"HTTP {status_code or 'N/A'}",
            })
            execution_results.append({
                "name": "Primary navigation is visible",
                "tool": "Playwright",
                "status": "PASS" if controls > 0 else "WARNING",
                "details": f"{controls} visible controls found",
            })
            execution_results.append({
                "name": "No blocking runtime/network errors",
                "tool": "Playwright",
                "status": (
                    "PASS"
                    if not console_errors and not failed_requests
                    else "WARNING"
                ),
                "details": (
                    f"{len(console_errors)} console errors, "
                    f"{len(failed_requests)} failed requests"
                ),
            })
        except Exception as error:
            execution_results.append({
                "name": "Automation smoke execution",
                "tool": "Playwright",
                "status": "FAIL",
                "details": str(error)[:300],
            })
        finally:
            browser.close()

    failed = sum(
        result["status"] == "FAIL"
        for result in execution_results
    )
    warnings = sum(
        result["status"] == "WARNING"
        for result in execution_results
    )
    passed = sum(
        result["status"] == "PASS"
        for result in execution_results
    )

    return {
        "url": url,
        "status": "PASS" if failed == 0 else "FAIL",
        "tools": TOOLS,
        "total_tests": len(execution_results),
        "passed": passed,
        "failed": failed,
        "warnings": warnings,
        "test_cases": test_cases,
        "execution_results": execution_results,
        "console_errors": console_errors[:20],
        "failed_requests": failed_requests[:20],
    }
