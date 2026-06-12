from playwright.sync_api import sync_playwright


DEVICES = [
    {
        "name": "iPhone",
        "viewport": {
            "width": 390,
            "height": 844,
        },
        "user_agent":
            "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) "
            "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 "
            "Mobile/15E148 Safari/604.1",
    },
    {
        "name": "Android",
        "viewport": {
            "width": 412,
            "height": 915,
        },
        "user_agent":
            "Mozilla/5.0 (Linux; Android 14; Pixel 7) "
            "AppleWebKit/537.36 (KHTML, like Gecko) "
            "Chrome/120.0.0.0 Mobile Safari/537.36",
    },
]


def _audit_mobile_page(page):
    return page.evaluate(
        """
        () => {
          const horizontalOverflow = Math.max(
            document.documentElement.scrollWidth,
            document.body.scrollWidth
          ) > window.innerWidth + 1;

          const viewportMeta = Boolean(
            document.querySelector("meta[name='viewport']")
          );

          const visibleControls = [
            ...document.querySelectorAll(
              "button, a, input, select, textarea, [role='button']"
            )
          ].filter((element) => {
            const style = getComputedStyle(element);
            const rect = element.getBoundingClientRect();
            return (
              style.display !== "none" &&
              style.visibility !== "hidden" &&
              rect.width > 0 &&
              rect.height > 0
            );
          });

          const smallTapTargets = visibleControls.filter((element) => {
            const rect = element.getBoundingClientRect();
            return rect.width < 44 || rect.height < 44;
          }).length;

          return {
            viewport_meta: viewportMeta,
            horizontal_overflow: horizontalOverflow,
            small_tap_targets: smallTapTargets
          };
        }
        """
    )


def run_mobile_tests(url: str):
    results = []

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True
        )

        for device in DEVICES:
            context = browser.new_context(
                viewport=device["viewport"],
                user_agent=device["user_agent"],
                is_mobile=True,
                has_touch=True,
            )
            page = context.new_page()

            try:
                response = page.goto(
                    url,
                    wait_until="networkidle",
                    timeout=60000,
                )
                audit = _audit_mobile_page(page)
                status_code = (
                    response.status
                    if response
                    else None
                )
                issues = []

                if status_code is not None and status_code >= 400:
                    issues.append("Mobile page returned HTTP error")

                if not audit["viewport_meta"]:
                    issues.append("Missing mobile viewport meta tag")

                if audit["horizontal_overflow"]:
                    issues.append("Horizontal overflow on mobile viewport")

                if audit["small_tap_targets"]:
                    issues.append(
                        f"{audit['small_tap_targets']} tap targets below 44px"
                    )

                results.append({
                    "device": device["name"],
                    "status": "PASS" if not issues else "FAIL",
                    "status_code": status_code,
                    "viewport": device["viewport"],
                    "issues": issues,
                    "audit": audit,
                })
            except Exception as error:
                results.append({
                    "device": device["name"],
                    "status": "FAIL",
                    "status_code": None,
                    "viewport": device["viewport"],
                    "issues": [str(error)[:300]],
                    "audit": {},
                })
            finally:
                context.close()

        browser.close()

    failed = sum(
        result["status"] == "FAIL"
        for result in results
    )

    return {
        "url": url,
        "status": "PASS" if failed == 0 else "FAIL",
        "total_devices": len(results),
        "passed": len(results) - failed,
        "failed": failed,
        "devices": results,
    }
