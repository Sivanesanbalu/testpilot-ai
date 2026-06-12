from playwright.sync_api import sync_playwright


MAX_BUTTONS = 12
CONTROL_SELECTOR = (
    "button:visible, "
    "input[type='submit']:visible, "
    "input[type='button']:visible, "
    "a[role='button']:visible"
)
DESTRUCTIVE_WORDS = {
    "delete",
    "remove",
    "logout",
    "sign out",
    "unsubscribe",
    "purchase",
    "pay",
    "checkout",
}


def _is_destructive(label: str) -> bool:
    normalized = label.lower()
    return any(word in normalized for word in DESTRUCTIVE_WORDS)


def _get_control_label(control, fallback: str) -> str:
    return (
        control.inner_text().strip()
        or control.get_attribute("value")
        or control.get_attribute("aria-label")
        or control.get_attribute("title")
        or fallback
    )


def run_functional_tests(url: str):
    tests = []
    console_errors = []
    failed_requests = []

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        context = browser.new_context(
            viewport={"width": 1440, "height": 900}
        )
        page = context.new_page()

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
            status_code = response.status if response else None
            page_loaded = status_code is None or status_code < 400

            tests.append({
                "name": "Page loads successfully",
                "status": "PASS" if page_loaded else "FAIL",
                "details": (
                    f"HTTP {status_code}"
                    if status_code is not None
                    else "Page loaded"
                ),
            })

            controls = page.locator(CONTROL_SELECTOR)
            button_count = min(controls.count(), MAX_BUTTONS)
            control_labels = []

            for index in range(button_count):
                control = controls.nth(index)
                control_labels.append(
                    _get_control_label(
                        control,
                        f"Button {index + 1}",
                    )
                )

            for index, label in enumerate(control_labels):
                if _is_destructive(label):
                    tests.append({
                        "name": f"{label} responds to click",
                        "status": "SKIPPED",
                        "details": "Potentially destructive action",
                    })
                    continue

                page.goto(
                    url,
                    wait_until="domcontentloaded",
                    timeout=60000,
                )
                page.wait_for_timeout(500)

                control = page.locator(CONTROL_SELECTOR).nth(index)
                before_url = page.url
                before_html = page.locator("body").evaluate(
                    "(element) => element.outerHTML"
                )
                before_dialogs = page.locator(
                    "[role='dialog']:visible"
                ).count()

                try:
                    control.click(timeout=5000)
                    page.wait_for_timeout(750)

                    after_url = page.url
                    after_html = page.locator("body").evaluate(
                        "(element) => element.outerHTML"
                    )
                    after_dialogs = page.locator(
                        "[role='dialog']:visible"
                    ).count()
                    changed = (
                        before_url != after_url
                        or before_html != after_html
                        or after_dialogs > before_dialogs
                    )

                    tests.append({
                        "name": f"{label} responds to click",
                        "status": "PASS" if changed else "WARNING",
                        "details": (
                            "Navigation or UI change detected"
                            if changed
                            else "Click completed with no visible change"
                        ),
                    })
                except Exception as error:
                    tests.append({
                        "name": f"{label} responds to click",
                        "status": "FAIL",
                        "details": str(error)[:300],
                    })

        except Exception as error:
            tests.append({
                "name": "Page loads successfully",
                "status": "FAIL",
                "details": str(error)[:300],
            })
        finally:
            browser.close()

    passed = sum(test["status"] == "PASS" for test in tests)
    failed = sum(test["status"] == "FAIL" for test in tests)
    warnings = sum(test["status"] == "WARNING" for test in tests)
    skipped = sum(test["status"] == "SKIPPED" for test in tests)

    return {
        "url": url,
        "total_tests": len(tests),
        "passed": passed,
        "failed": failed,
        "warnings": warnings,
        "skipped": skipped,
        "console_errors": console_errors[:20],
        "failed_requests": failed_requests[:20],
        "tests": tests,
        "status": "PASS" if failed == 0 else "FAIL",
    }
