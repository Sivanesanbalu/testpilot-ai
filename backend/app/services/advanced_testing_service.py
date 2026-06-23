import json
import time
from statistics import median
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen

from playwright.sync_api import sync_playwright

from app.services.api_testing_service import run_api_tests


GRAPHQL_PATHS = (
    "/graphql",
    "/api/graphql",
    "/gql",
)

CONTRACT_FIELDS = (
    "id",
    "type",
    "status",
    "data",
    "error",
    "errors",
)


def run_graphql_tests(url: str):
    candidates = _candidate_urls(url, GRAPHQL_PATHS)
    checks = []

    for endpoint in candidates:
        result = _graphql_probe(endpoint)
        checks.append(result)

        if result["reachable"]:
            break

    reachable = [check for check in checks if check["reachable"]]
    warnings = sum(1 for check in checks if check["status"] == "WARNING")

    return {
        "type": "graphql_testing",
        "url": url,
        "status": "PASS" if reachable and warnings == 0 else "WARNING",
        "endpoints_checked": len(checks),
        "reachable_endpoints": len(reachable),
        "warnings": warnings,
        "checks": checks,
        "recommendations": [
            "Verify query, mutation, authorization, and depth/complexity limits for GraphQL APIs."
        ],
    }


def run_websocket_tests(url: str):
    discovered = set()
    console_errors = []

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page()

        page.on(
            "websocket",
            lambda websocket: discovered.add(websocket.url),
        )
        page.on(
            "console",
            lambda message: console_errors.append(message.text)
            if message.type == "error"
            else None,
        )

        try:
            page.goto(url, wait_until="networkidle", timeout=60000)
            page.wait_for_timeout(2000)
            content = page.content()
            discovered.update(_extract_websocket_urls(content, url))
        except Exception as error:
            console_errors.append(str(error)[:300])
        finally:
            browser.close()

    return {
        "type": "websocket_testing",
        "url": url,
        "status": "PASS" if discovered else "WARNING",
        "connections_detected": len(discovered),
        "errors": len(console_errors),
        "checks": [
            {
                "url": item,
                "status": "DETECTED",
                "details": "WebSocket endpoint or connection observed during page load.",
            }
            for item in sorted(discovered)
        ],
        "recommendations": [
            "Validate WebSocket auth, reconnect behavior, message ordering, and backpressure handling."
        ],
    }


def run_contract_tests(url: str, max_endpoints: int = 12):
    api_result = run_api_tests(url, max_endpoints=max_endpoints)
    executions = api_result.get("executions", [])
    checks = []

    for execution in executions:
        preview = execution.get("body_preview") or ""
        contract = _contract_from_preview(preview)
        checks.append({
            "endpoint": execution.get("url"),
            "method": execution.get("method"),
            "status_code": execution.get("status_code"),
            "contract_fields": contract["fields"],
            "status": contract["status"],
            "details": contract["details"],
        })

    failed = [check for check in checks if check["status"] == "FAIL"]

    return {
        "type": "contract_testing",
        "url": url,
        "status": "PASS" if checks and not failed else "WARNING",
        "contracts_checked": len(checks),
        "failed": len(failed),
        "checks": checks,
        "api_discovery": api_result.get("api_discovery", {}),
        "recommendations": [
            "Add OpenAPI/Pact contracts for critical service boundaries and run them in CI."
        ],
    }


def run_chaos_tests(url: str, samples: int = 5):
    samples = max(1, min(samples, 10))
    baseline = [_timed_request(url) for _ in range(samples)]
    fault_url = _append_query(url, "testpilot_chaos_probe=1")
    faulted = [_timed_request(fault_url) for _ in range(samples)]

    baseline_errors = sum(1 for item in baseline if item["error"])
    fault_errors = sum(1 for item in faulted if item["error"])
    degradation = _median_ms(faulted) - _median_ms(baseline)

    return {
        "type": "chaos_engineering",
        "url": url,
        "status": "PASS"
        if fault_errors <= baseline_errors and degradation < 1000
        else "WARNING",
        "experiments_run": 1,
        "baseline_error_rate": round(baseline_errors / samples * 100, 2),
        "fault_error_rate": round(fault_errors / samples * 100, 2),
        "latency_degradation_ms": max(0, degradation),
        "checks": [
            {
                "name": "Safe query fault probe",
                "status": "PASS"
                if fault_errors <= baseline_errors and degradation < 1000
                else "WARNING",
                "details": "Compared normal traffic with a harmless chaos query parameter.",
            }
        ],
        "recommendations": [
            "Run deeper chaos experiments in staging with dependency failures, latency injection, and rollback checks."
        ],
    }


def run_production_monitoring(url: str):
    probe = _timed_request(url)
    status = "PASS"

    if probe["error"] or (probe["status_code"] and probe["status_code"] >= 500):
        status = "FAIL"
    elif probe["duration_ms"] > 3000:
        status = "WARNING"

    return {
        "type": "production_monitoring",
        "url": url,
        "status": status,
        "uptime_probe": "down" if probe["error"] else "up",
        "status_code": probe["status_code"],
        "response_time_ms": probe["duration_ms"],
        "checks": [probe],
        "recommendations": [
            "Track uptime, latency percentiles, error budgets, logs, traces, and alert routing in production."
        ],
    }


def run_synthetic_monitoring(url: str):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page()
        started_at = time.perf_counter()
        steps = []

        try:
            response = page.goto(url, wait_until="domcontentloaded", timeout=60000)
            steps.append({
                "name": "Load page",
                "status": "PASS" if response and response.status < 400 else "FAIL",
                "status_code": response.status if response else None,
            })

            title = page.title()
            steps.append({
                "name": "Read title",
                "status": "PASS" if title else "WARNING",
                "details": title or "No document title found",
            })

            first_link = page.locator("a").first()
            steps.append({
                "name": "Navigation affordance",
                "status": "PASS" if first_link.count() else "WARNING",
                "details": "At least one link found" if first_link.count() else "No links found",
            })
        except Exception as error:
            steps.append({
                "name": "Synthetic journey",
                "status": "FAIL",
                "details": str(error)[:300],
            })
        finally:
            browser.close()

    failures = [step for step in steps if step["status"] == "FAIL"]

    return {
        "type": "synthetic_monitoring",
        "url": url,
        "status": "PASS" if not failures else "FAIL",
        "journeys_run": 1,
        "steps_passed": sum(1 for step in steps if step["status"] == "PASS"),
        "total_steps": len(steps),
        "duration_ms": round((time.perf_counter() - started_at) * 1000),
        "checks": steps,
        "recommendations": [
            "Schedule browser journeys for login, checkout, search, and other critical production paths."
        ],
    }


def run_rum_tests(url: str):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page()

        try:
            page.goto(url, wait_until="networkidle", timeout=60000)
            metrics = page.evaluate(
                """() => {
                    const nav = performance.getEntriesByType('navigation')[0];
                    const resources = performance.getEntriesByType('resource');
                    return {
                        domContentLoaded: nav ? Math.round(nav.domContentLoadedEventEnd) : 0,
                        loadEvent: nav ? Math.round(nav.loadEventEnd) : 0,
                        transferSize: resources.reduce((sum, item) => sum + (item.transferSize || 0), 0),
                        resourceCount: resources.length,
                        rumAgentDetected: Boolean(
                            window.newrelic ||
                            window.Datadog ||
                            window.DD_RUM ||
                            window.Sentry ||
                            window.appInsights
                        )
                    };
                }"""
            )
        except Exception as error:
            metrics = {
                "error": str(error)[:300],
                "domContentLoaded": 0,
                "loadEvent": 0,
                "transferSize": 0,
                "resourceCount": 0,
                "rumAgentDetected": False,
            }
        finally:
            browser.close()

    status = "PASS" if metrics.get("rumAgentDetected") else "WARNING"

    return {
        "type": "real_user_monitoring",
        "url": url,
        "status": status,
        "rum_agent_detected": metrics.get("rumAgentDetected", False),
        "dom_content_loaded_ms": metrics.get("domContentLoaded", 0),
        "load_event_ms": metrics.get("loadEvent", 0),
        "resource_count": metrics.get("resourceCount", 0),
        "transfer_kb": round((metrics.get("transferSize", 0) or 0) / 1024, 2),
        "checks": [
            {
                "name": "RUM agent detection",
                "status": status,
                "details": "Known RUM agent detected"
                if metrics.get("rumAgentDetected")
                else "No common RUM agent detected in browser globals.",
            }
        ],
        "recommendations": [
            "Instrument real-user sessions for Core Web Vitals, JavaScript errors, route changes, and user geography."
        ],
    }


def _candidate_urls(url: str, paths: tuple[str, ...]):
    parsed = urlparse(url)
    origin = f"{parsed.scheme}://{parsed.netloc}"
    return [urljoin(origin, path) for path in paths]


def _graphql_probe(endpoint: str):
    payload = json.dumps({"query": "{ __typename }"}).encode("utf-8")
    request = Request(
        endpoint,
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    started_at = time.perf_counter()

    try:
        with urlopen(request, timeout=15) as response:
            body = response.read(1200).decode("utf-8", errors="ignore")
            status_code = response.status
    except Exception as error:
        return {
            "endpoint": endpoint,
            "reachable": False,
            "status": "WARNING",
            "status_code": None,
            "response_time_ms": round((time.perf_counter() - started_at) * 1000),
            "details": str(error)[:300],
        }

    valid_graphql = "__typename" in body or "errors" in body or "data" in body

    return {
        "endpoint": endpoint,
        "reachable": status_code < 500,
        "status": "PASS" if status_code < 400 and valid_graphql else "WARNING",
        "status_code": status_code,
        "response_time_ms": round((time.perf_counter() - started_at) * 1000),
        "details": "GraphQL response shape detected"
        if valid_graphql
        else body[:300],
    }


def _extract_websocket_urls(content: str, page_url: str):
    parsed = urlparse(page_url)
    origin = f"{'wss' if parsed.scheme == 'https' else 'ws'}://{parsed.netloc}"
    found = set()

    for token in ("ws://", "wss://"):
        start = 0
        while True:
            index = content.find(token, start)

            if index == -1:
                break

            end = min(
                [
                    value
                    for value in (
                        content.find('"', index),
                        content.find("'", index),
                        content.find(")", index),
                        content.find("<", index),
                    )
                    if value != -1
                ]
                or [index + 200]
            )
            found.add(content[index:end])
            start = end

    if "new WebSocket(" in content and not found:
        found.add(f"{origin}/<runtime-websocket>")

    return found


def _contract_from_preview(preview: str):
    if not preview:
        return {
            "fields": [],
            "status": "WARNING",
            "details": "No response body available for contract inference.",
        }

    try:
        parsed = json.loads(preview)
    except Exception:
        return {
            "fields": [],
            "status": "WARNING",
            "details": "Response preview is not JSON.",
        }

    sample = parsed[0] if isinstance(parsed, list) and parsed else parsed
    fields = sorted(sample.keys()) if isinstance(sample, dict) else []
    matched = [field for field in fields if field.lower() in CONTRACT_FIELDS]

    return {
        "fields": fields[:20],
        "status": "PASS" if matched else "WARNING",
        "details": "Inferred stable response fields."
        if matched
        else "No common contract fields found in sample response.",
    }


def _append_query(url: str, query: str):
    separator = "&" if "?" in url else "?"
    return f"{url}{separator}{query}"


def _timed_request(url: str):
    started_at = time.perf_counter()

    try:
        request = Request(url, headers={"User-Agent": "TestPilotAI/1.0"})

        with urlopen(request, timeout=15) as response:
            response.read(256)

            return {
                "url": url,
                "status_code": response.status,
                "duration_ms": round((time.perf_counter() - started_at) * 1000),
                "error": None,
            }
    except Exception as error:
        return {
            "url": url,
            "status_code": None,
            "duration_ms": round((time.perf_counter() - started_at) * 1000),
            "error": str(error)[:300],
        }


def _median_ms(results):
    values = [item["duration_ms"] for item in results]
    return round(median(values)) if values else 0
