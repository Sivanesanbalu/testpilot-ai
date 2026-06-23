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

SAFE_REPLAY_HEADERS = {
    "accept",
    "content-type",
    "authorization",
    "x-api-key",
    "x-requested-with",
}

REPLAY_METHODS = {
    "GET",
    "POST",
}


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


def _endpoint_key(endpoint):
    return (
        endpoint.get("method"),
        endpoint.get("url"),
        endpoint.get("post_data") or "",
    )


def _safe_headers(headers):
    cleaned = {}

    for key, value in (headers or {}).items():
        lower_key = key.lower()

        if lower_key in SAFE_REPLAY_HEADERS:
            cleaned[key] = value

    return cleaned


def _endpoint_from_request(request):
    headers = request.headers
    post_data = None

    try:
        post_data = request.post_data
    except Exception:
        post_data = None

    return {
        "method": request.method,
        "url": request.url,
        "resource_type": request.resource_type,
        "headers": _safe_headers(headers),
        "post_data": post_data,
    }


def _validate_api_execution(endpoint, response, duration_ms, body_preview):
    status_code = response.status
    headers = response.headers
    content_type = headers.get("content-type", "unknown")
    status = "PASS"
    severity = "None"
    issue = "Response validated"

    if status_code >= 500:
        status = "FAIL"
        severity = "High"
        issue = "Server error during API execution"
    elif status_code >= 400:
        status = "FAIL"
        severity = "Medium"
        issue = "Client error during API execution"
    elif duration_ms > 3000:
        status = "WARNING"
        severity = "Medium"
        issue = "Slow API response"
    elif (
        _looks_like_api(endpoint["url"], endpoint["resource_type"])
        and "json" not in content_type.lower()
        and endpoint["method"] == "GET"
    ):
        status = "WARNING"
        severity = "Low"
        issue = "API response is not JSON"
    elif not body_preview and endpoint["method"] == "GET":
        status = "WARNING"
        severity = "Low"
        issue = "Empty API response body"

    return {
        "name": f"{endpoint['method']} {endpoint['url']}",
        "method": endpoint["method"],
        "url": endpoint["url"],
        "resource_type": endpoint["resource_type"],
        "status_code": status_code,
        "response_time_ms": duration_ms,
        "content_type": content_type,
        "status": status,
        "severity": severity,
        "details": issue,
        "body_preview": body_preview[:500] if body_preview else "",
    }


def _issue_from_execution(execution):
    if execution["status"] == "PASS":
        return None

    return {
        "endpoint": f"{execution['method']} {execution['url']}",
        "severity": execution["severity"],
        "issue": execution["details"],
        "status_code": execution.get("status_code"),
        "response_time_ms": execution.get("response_time_ms"),
        "recommendation": _api_recommendation(execution),
    }


def _api_recommendation(execution):
    status_code = execution.get("status_code")
    details = (
        execution.get("details")
        or ""
    ).lower()

    if status_code and status_code >= 500:
        return "Inspect backend logs, exception traces, and upstream dependencies for this endpoint."
    if status_code and status_code >= 400:
        return "Verify request parameters, auth/session state, and validation rules for this endpoint."
    if "slow" in details:
        return "Check database queries, caching, payload size, and third-party latency."
    if "not json" in details:
        return "Confirm the endpoint contract and response content-type."
    if "empty" in details:
        return "Validate response serialization and expected data availability."

    return "Replay the endpoint with trace/logging enabled and compare against the expected API contract."


def run_api_tests(url: str, max_endpoints: int = 20):
    checks = []
    discovered = {}
    executions = []
    issues = []
    request_started_at = {}
    failed_requests = []

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page()

        def handle_request(request):
            request_started_at[request] = time.perf_counter()

            if (
                request.method in REPLAY_METHODS
                and _looks_like_api(
                    request.url,
                    request.resource_type
                )
            ):
                endpoint = _endpoint_from_request(request)
                discovered.setdefault(
                    _endpoint_key(endpoint),
                    endpoint
                )

        page.on("request", handle_request)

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

            for endpoint in list(discovered.values())[:max_endpoints]:
                started_at = time.perf_counter()

                try:
                    fetch_options = {
                        "method": endpoint["method"],
                        "headers": endpoint.get("headers") or {},
                        "timeout": 30000,
                    }

                    if (
                        endpoint["method"] == "POST"
                        and endpoint.get("post_data") is not None
                    ):
                        fetch_options["data"] = endpoint["post_data"]

                    response = page.context.request.fetch(
                        endpoint["url"],
                        **fetch_options
                    )
                    duration_ms = round(
                        (time.perf_counter() - started_at) * 1000
                    )

                    try:
                        body_preview = response.text()[:500]
                    except Exception:
                        body_preview = ""

                    execution = _validate_api_execution(
                        endpoint,
                        response,
                        duration_ms,
                        body_preview
                    )
                    executions.append(execution)

                    issue = _issue_from_execution(execution)

                    if issue:
                        issues.append(issue)

                except Exception as error:
                    execution = {
                        "name": f"{endpoint['method']} {endpoint['url']}",
                        "method": endpoint["method"],
                        "url": endpoint["url"],
                        "resource_type": endpoint["resource_type"],
                        "status_code": None,
                        "response_time_ms": 0,
                        "content_type": "unknown",
                        "status": "FAIL",
                        "severity": "High",
                        "details": str(error)[:300],
                        "body_preview": "",
                    }
                    executions.append(execution)
                    issue = _issue_from_execution(execution)

                    if issue:
                        issues.append(issue)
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

    failed_executions = [
        execution for execution in executions
        if execution["status"] == "FAIL"
    ]
    warning_executions = [
        execution for execution in executions
        if execution["status"] == "WARNING"
    ]
    passed_executions = [
        execution for execution in executions
        if execution["status"] == "PASS"
    ]
    total_failed = (
        len(failed_checks)
        + len(failed_requests)
        + len(failed_executions)
    )

    return {
        "url": url,
        "status": "PASS" if total_failed == 0 else "FAIL",
        "total_tests": len(checks) + len(executions),
        "discovered_count": len(discovered),
        "executed_count": len(executions),
        "passed": len(passed_checks) + len(passed_executions),
        "failed": total_failed,
        "warnings": len(warning_checks) + len(warning_executions),
        "api_discovery": {
            "source": "Browser network traffic",
            "methods": sorted({
                endpoint["method"]
                for endpoint in discovered.values()
            }),
            "endpoints": [
                {
                    "method": endpoint["method"],
                    "url": endpoint["url"],
                    "resource_type": endpoint["resource_type"],
                    "has_body": bool(endpoint.get("post_data")),
                }
                for endpoint in list(discovered.values())[:max_endpoints]
            ],
        },
        "executions": executions[:50],
        "issues": issues[:50],
        "failed_requests": failed_requests[:20],
        "checks": checks[:50],
    }
