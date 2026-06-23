import json
import re
import time
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright


DATABASE_ERROR_PATTERNS = (
    "sql syntax",
    "mysql",
    "postgres",
    "postgresql",
    "sqlite",
    "mongodb",
    "mongoerror",
    "ora-",
    "odbc",
    "jdbc",
    "duplicate key",
    "foreign key",
    "constraint failed",
    "deadlock",
    "database error",
    "prisma",
    "sequelize",
    "typeorm",
)

DATA_ENDPOINT_HINTS = (
    "/api/",
    "/graphql",
    "/users",
    "/user",
    "/auth",
    "/login",
    "/signup",
    "/orders",
    "/products",
    "/projects",
    "/reports",
    "/items",
    "/search",
    ".json",
)

SENSITIVE_FIELDS = (
    "password",
    "token",
    "secret",
    "api_key",
    "apikey",
    "private",
    "credential",
)


def run_database_tests(url: str, max_endpoints: int = 20):
    discovered = {}
    executions = []
    findings = []

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page()

        def handle_request(request):
            if request.method != "GET":
                return

            if not _looks_database_backed(
                request.url,
                request.resource_type,
            ):
                return

            discovered.setdefault(
                request.url,
                {
                    "method": request.method,
                    "url": request.url,
                    "resource_type": request.resource_type,
                },
            )

        page.on("request", handle_request)

        try:
            page.goto(
                url,
                wait_until="networkidle",
                timeout=60000,
            )
            page.wait_for_timeout(1000)

            for endpoint in list(discovered.values())[:max_endpoints]:
                execution = _execute_database_contract_check(
                    page,
                    endpoint,
                )
                executions.append(execution)
                findings.extend(execution["findings"])

        except Exception as error:
            findings.append({
                "severity": "High",
                "category": "Connectivity",
                "endpoint": url,
                "message": "Unable to open target application",
                "evidence": str(error)[:300],
                "recommendation": (
                    "Verify the application URL is reachable and can load "
                    "before running database-backed checks."
                ),
            })
        finally:
            browser.close()

    coverage = _coverage(discovered.values())
    high_count = _count_by_severity(findings, "High")
    medium_count = _count_by_severity(findings, "Medium")
    low_count = _count_by_severity(findings, "Low")
    score = max(
        0,
        100 - high_count * 20 - medium_count * 10 - low_count * 4,
    )

    return {
        "type": "database_testing",
        "url": url,
        "status": "PASS" if high_count == 0 else "FAIL",
        "database_score": score,
        "summary": {
            "endpoints_discovered": len(discovered),
            "endpoints_checked": len(executions),
            "findings": len(findings),
            "high": high_count,
            "medium": medium_count,
            "low": low_count,
        },
        "coverage": coverage,
        "checks": executions,
        "findings": findings[:50],
        "recommendations": _recommendations(findings, coverage),
    }


def _execute_database_contract_check(page, endpoint):
    started_at = time.perf_counter()
    findings = []

    try:
        response = page.context.request.get(
            endpoint["url"],
            timeout=30000,
        )
        duration_ms = round(
            (time.perf_counter() - started_at) * 1000
        )
        status_code = response.status
        content_type = response.headers.get(
            "content-type",
            "unknown",
        )

        try:
            body = response.text()
        except Exception:
            body = ""

        parsed_json = _parse_json(body, content_type)
        schema = _infer_schema(parsed_json)

        if status_code >= 500:
            findings.append(_finding(
                "High",
                "Query Reliability",
                endpoint["url"],
                "Database-backed endpoint returned a server error",
                f"HTTP {status_code}",
                "Inspect database queries, migrations, indexes, and upstream service health.",
            ))
        elif status_code >= 400:
            findings.append(_finding(
                "Medium",
                "Data Access",
                endpoint["url"],
                "Database-backed endpoint returned a client error",
                f"HTTP {status_code}",
                "Verify auth/session requirements, route parameters, and request validation.",
            ))

        if duration_ms > 3000:
            findings.append(_finding(
                "Medium",
                "Query Performance",
                endpoint["url"],
                "Slow database-backed response",
                f"{duration_ms}ms",
                "Review query plans, indexes, pagination, caching, and N+1 query patterns.",
            ))

        lower_body = body.lower()
        leaked_error = next(
            (
                pattern
                for pattern in DATABASE_ERROR_PATTERNS
                if pattern in lower_body
            ),
            None,
        )

        if leaked_error:
            findings.append(_finding(
                "High",
                "Error Leakage",
                endpoint["url"],
                "Database implementation detail leaked in response",
                leaked_error,
                "Return generic client-safe errors and log database details server-side only.",
            ))

        sensitive_hits = _sensitive_fields(parsed_json)

        if sensitive_hits:
            findings.append(_finding(
                "High",
                "Sensitive Data Exposure",
                endpoint["url"],
                "Response contains sensitive-looking fields",
                ", ".join(sorted(sensitive_hits)[:8]),
                "Remove secrets from API payloads and verify response serializers/DTOs.",
            ))

        if parsed_json is None and "json" in content_type.lower():
            findings.append(_finding(
                "Medium",
                "Data Contract",
                endpoint["url"],
                "JSON endpoint returned invalid JSON",
                body[:160],
                "Validate serialization and response middleware for this endpoint.",
            ))

        if parsed_json in ([], {}, None) and status_code < 400:
            findings.append(_finding(
                "Low",
                "Data Completeness",
                endpoint["url"],
                "Endpoint returned an empty payload",
                "Empty response",
                "Confirm whether empty state is expected or data seeding/filtering is broken.",
            ))

        return {
            "endpoint": endpoint["url"],
            "method": endpoint["method"],
            "status_code": status_code,
            "response_time_ms": duration_ms,
            "content_type": content_type,
            "schema": schema,
            "record_count": _record_count(parsed_json),
            "status": "FAIL" if any(
                item["severity"] == "High"
                for item in findings
            ) else "PASS",
            "findings": findings,
        }

    except Exception as error:
        return {
            "endpoint": endpoint["url"],
            "method": endpoint["method"],
            "status_code": None,
            "response_time_ms": round(
                (time.perf_counter() - started_at) * 1000
            ),
            "content_type": "unknown",
            "schema": {},
            "record_count": 0,
            "status": "FAIL",
            "findings": [
                _finding(
                    "High",
                    "Connectivity",
                    endpoint["url"],
                    "Unable to replay database-backed endpoint",
                    str(error)[:300],
                    "Check route availability, auth requirements, and backend/database connectivity.",
                )
            ],
        }


def _looks_database_backed(url: str, resource_type: str):
    parsed = urlparse(url)
    path = parsed.path.lower()

    return (
        resource_type in {"fetch", "xhr"}
        or any(hint in path for hint in DATA_ENDPOINT_HINTS)
    )


def _parse_json(body: str, content_type: str):
    if "json" not in content_type.lower() and not body.strip().startswith(("{", "[")):
        return None

    try:
        return json.loads(body)
    except Exception:
        return None


def _infer_schema(value):
    sample = value

    if isinstance(value, list):
        sample = value[0] if value else {}

    if isinstance(sample, dict):
        return {
            key: _schema_type(val)
            for key, val in sample.items()
        }

    return {
        "root": _schema_type(sample),
    }


def _schema_type(value):
    if value is None:
        return "null"
    if isinstance(value, bool):
        return "boolean"
    if isinstance(value, int) or isinstance(value, float):
        return "number"
    if isinstance(value, list):
        return "array"
    if isinstance(value, dict):
        return "object"

    return "string"


def _record_count(value):
    if isinstance(value, list):
        return len(value)
    if isinstance(value, dict):
        for key in ("data", "items", "results", "records"):
            if isinstance(value.get(key), list):
                return len(value[key])
        return 1

    return 0


def _sensitive_fields(value):
    matches = set()

    def walk(item, path=""):
        if isinstance(item, dict):
            for key, val in item.items():
                next_path = f"{path}.{key}" if path else key

                if any(
                    sensitive in key.lower()
                    for sensitive in SENSITIVE_FIELDS
                ):
                    matches.add(next_path)

                walk(val, next_path)
        elif isinstance(item, list):
            for index, val in enumerate(item[:5]):
                walk(val, f"{path}[{index}]")

    walk(value)

    return matches


def _coverage(endpoints):
    names = [
        urlparse(endpoint["url"]).path.lower()
        for endpoint in endpoints
    ]

    return {
        "read_paths": len(names),
        "auth_paths": len([
            name
            for name in names
            if "auth" in name or "login" in name or "user" in name
        ]),
        "list_paths": len([
            name
            for name in names
            if re.search(r"/(list|search|items|reports|projects|products|orders)", name)
        ]),
        "detail_paths": len([
            name
            for name in names
            if re.search(r"/[0-9a-f-]{8,}($|/)", name)
        ]),
        "mutation_paths": 0,
        "mode": "read-only",
    }


def _recommendations(findings, coverage):
    recommendations = []

    if coverage["read_paths"] == 0:
        recommendations.append(
            "No database-backed API traffic was discovered. Add authenticated flows or API seed pages for stronger database coverage."
        )

    if coverage["mutation_paths"] == 0:
        recommendations.append(
            "Run write-path database tests in a staging environment with seeded data to validate create, update, delete, rollback, and constraint behavior."
        )

    if any(
        finding["category"] == "Query Performance"
        for finding in findings
    ):
        recommendations.append(
            "Profile slow endpoints and add indexes or pagination where response time exceeds the service target."
        )

    if any(
        finding["category"] == "Sensitive Data Exposure"
        for finding in findings
    ):
        recommendations.append(
            "Audit response schemas and remove secret-bearing fields from public API serializers."
        )

    if not recommendations:
        recommendations.append(
            "Read-only database contract checks passed. Add staging write-path scenarios for complete database assurance."
        )

    return recommendations


def _count_by_severity(findings, severity):
    return len([
        finding
        for finding in findings
        if finding["severity"] == severity
    ])


def _finding(
    severity,
    category,
    endpoint,
    message,
    evidence,
    recommendation,
):
    return {
        "severity": severity,
        "category": category,
        "endpoint": endpoint,
        "message": message,
        "evidence": evidence,
        "recommendation": recommendation,
    }
