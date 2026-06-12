import time
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright


API_RESOURCE_TYPES = {
    "document",
    "fetch",
    "xhr",
}

API_HINTS = (
    "/api/",
    "/graphql",
    ".json",
)


def _looks_like_api(url: str, resource_type: str) -> bool:
    parsed = urlparse(url)
    path = parsed.path.lower()

    return (
        resource_type in {"fetch", "xhr"}
        or any(hint in path for hint in API_HINTS)
    )


def _build_check(response, duration_ms):
    request = response.request
    url = response.url
    resource_type = request.resource_type
    status_code = response.status
    headers = response.headers
    content_type = headers.get("content-type", "")
    is_api = _looks_like_api(url, resource_type)

    if resource_type not in API_RESOURCE_TYPES and not is_api:
        return None

    if status_code >= 500:
        status = "FAIL"
        severity = "High"
        message = "Server error response"
    elif status_code >= 400:
        status = "FAIL"
        severity = "Medium"
        message = "Client error response"
    elif is_api and "json" not in content_type.lower():
        status = "WARNING"
        severity = "Low"
        message = "API-like response is not JSON"
    elif duration_ms > 3000:
        status = "WARNING"
        severity = "Medium"
        message = "Slow API response"
    else:
        status = "PASS"
        severity = "None"
        message = "Response OK"

    return {
        "name": f"{request.method} {url}",
        "method": request.method,
        "url": url,
        "resource_type": resource_type,
        "status_code": status_code,
        "response_time_ms": duration_ms,
        "content_type": content_type or "unknown",
        "status": status,
        "severity": severity,
        "details": message,
    }


def run_api_tests(url: str):
    checks = []
    request_started_at = {}
    failed_requests = []

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page()

        page.on(
            "request",
            lambda request: request_started_at.update({
                request: time.perf_counter()
            }),
        )

        def handle_response(response):
            started_at = request_started_at.get(response.request)
            duration_ms = 0

            if started_at:
                duration_ms = round(
                    (time.perf_counter() - started_at) * 1000
                )

            check = _build_check(response, duration_ms)

            if check:
                checks.append(check)

        page.on("response", handle_response)
        def handle_request_failed(request):
            failure = request.failure

            if callable(failure):
                failure = failure()

            failed_requests.append({
                "method": request.method,
                "url": request.url,
                "resource_type": request.resource_type,
                "error": failure or "Request failed",
            })

        page.on("requestfailed", handle_request_failed)

        try:
            page.goto(
                url,
                wait_until="networkidle",
                timeout=60000,
            )
            page.wait_for_timeout(1000)
        except Exception as error:
            checks.append({
                "name": "Open target URL",
                "method": "GET",
                "url": url,
                "resource_type": "document",
                "status_code": None,
                "response_time_ms": 0,
                "content_type": "unknown",
                "status": "FAIL",
                "severity": "High",
                "details": str(error)[:300],
            })
        finally:
            browser.close()

    failed_checks = [
        check for check in checks
        if check["status"] == "FAIL"
    ]
    warning_checks = [
        check for check in checks
        if check["status"] == "WARNING"
    ]
    passed_checks = [
        check for check in checks
        if check["status"] == "PASS"
    ]

    for request in failed_requests[:20]:
        checks.append({
            "name": f"{request['method']} {request['url']}",
            "method": request["method"],
            "url": request["url"],
            "resource_type": request["resource_type"],
            "status_code": None,
            "response_time_ms": 0,
            "content_type": "unknown",
            "status": "FAIL",
            "severity": "High",
            "details": request["error"],
        })

    total_failed = len(failed_checks) + len(failed_requests)

    return {
        "url": url,
        "status": "PASS" if total_failed == 0 else "FAIL",
        "total_tests": len(checks),
        "passed": len(passed_checks),
        "failed": total_failed,
        "warnings": len(warning_checks),
        "failed_requests": failed_requests[:20],
        "checks": checks[:50],
    }
