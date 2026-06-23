import json
import os
import ssl
import time
from http.cookies import SimpleCookie
from urllib.error import URLError
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse
from urllib.request import Request, urlopen


ZAP_BASE_URL = os.getenv(
    "ZAP_API_URL",
    "http://127.0.0.1:8080"
).rstrip("/")
ZAP_API_KEY = os.getenv(
    "ZAP_API_KEY",
    ""
)

SECURITY_HEADERS = {
    "strict-transport-security": {
        "severity": "Medium",
        "recommendation": "Add Strict-Transport-Security for HTTPS deployments.",
    },
    "content-security-policy": {
        "severity": "High",
        "recommendation": "Add a restrictive Content-Security-Policy to reduce XSS blast radius.",
    },
    "x-content-type-options": {
        "severity": "Low",
        "recommendation": "Set X-Content-Type-Options to nosniff.",
    },
    "x-frame-options": {
        "severity": "Medium",
        "recommendation": "Set X-Frame-Options or frame-ancestors to prevent clickjacking.",
    },
    "referrer-policy": {
        "severity": "Low",
        "recommendation": "Set Referrer-Policy to limit cross-origin referrer leakage.",
    },
    "permissions-policy": {
        "severity": "Low",
        "recommendation": "Set Permissions-Policy to restrict browser capabilities.",
    },
}

XSS_PAYLOAD = "<script>alert('testpilot-xss')</script>"
SQL_PAYLOAD = "' OR '1'='1"
SQL_ERROR_SIGNATURES = (
    "sql syntax",
    "mysql",
    "postgresql",
    "sqlite",
    "ora-",
    "odbc",
    "syntax error",
    "unclosed quotation",
)


def run_security_tests(
    url: str,
    active_scan: bool = True,
    timeout_seconds: int = 120
):
    zap_result = _run_zap_scan(
        url,
        active_scan,
        timeout_seconds
    )
    fallback_result = _run_fallback_checks(
        url
    )

    findings = _dedupe_findings(
        zap_result["findings"] + fallback_result["findings"]
    )
    summary = _summary(
        findings
    )

    return {
        "status": "FAIL" if summary["high"] or summary["medium"] else "PASS",
        "tool": "OWASP ZAP",
        "zap_available": zap_result["available"],
        "zap_active_scan": zap_result["active_scan"],
        "url": url,
        "summary": summary,
        "coverage": {
            "xss": _category_status(findings, "XSS"),
            "sql_injection": _category_status(findings, "SQL Injection"),
            "security_headers": _category_status(findings, "Security Headers"),
            "cookie_issues": _category_status(findings, "Cookie Issues"),
        },
        "findings": findings,
        "zap": zap_result["metadata"],
    }


def _run_zap_scan(
    url,
    active_scan,
    timeout_seconds
):
    metadata = {
        "base_url": ZAP_BASE_URL,
        "message": "",
    }

    try:
        version = _zap_request(
            "/JSON/core/view/version/"
        )
    except Exception as error:
        metadata["message"] = f"ZAP is not reachable: {error}"
        return {
            "available": False,
            "active_scan": False,
            "findings": [],
            "metadata": metadata,
        }

    metadata["version"] = version.get("version")

    try:
        _zap_request(
            "/JSON/core/action/accessUrl/",
            {
                "url": url,
                "followRedirects": "true",
            }
        )
        spider_id = _zap_request(
            "/JSON/spider/action/scan/",
            {
                "url": url,
                "recurse": "true",
            }
        ).get("scan")
        _poll_zap_scan(
            "/JSON/spider/view/status/",
            spider_id,
            timeout_seconds
        )

        ascan_id = None
        if active_scan:
            ascan_id = _zap_request(
                "/JSON/ascan/action/scan/",
                {
                    "url": url,
                    "recurse": "true",
                    "inScopeOnly": "false",
                }
            ).get("scan")
            _poll_zap_scan(
                "/JSON/ascan/view/status/",
                ascan_id,
                timeout_seconds
            )

        alerts = _zap_request(
            "/JSON/core/view/alerts/",
            {
                "baseurl": url,
                "start": "0",
                "count": "200",
            }
        ).get("alerts", [])

        return {
            "available": True,
            "active_scan": bool(active_scan),
            "findings": [
                _finding_from_zap_alert(alert)
                for alert in alerts
            ],
            "metadata": {
                **metadata,
                "spider_scan_id": spider_id,
                "active_scan_id": ascan_id,
                "alerts": len(alerts),
            },
        }
    except Exception as error:
        metadata["message"] = f"ZAP scan failed: {error}"
        return {
            "available": True,
            "active_scan": False,
            "findings": [],
            "metadata": metadata,
        }


def _run_fallback_checks(
    url
):
    findings = []

    try:
        response = _http_get(
            url
        )
    except Exception as error:
        return {
            "findings": [
                _finding(
                    "Target Reachability",
                    "High",
                    "Target could not be reached for security testing.",
                    url,
                    str(error),
                    "Confirm the URL is reachable from the backend and retry.",
                )
            ]
        }

    headers = {
        key.lower(): value
        for key, value in response["headers"].items()
    }

    findings.extend(
        _security_header_findings(
            url,
            headers
        )
    )
    findings.extend(
        _cookie_findings(
            url,
            response["headers"].get_all("Set-Cookie", [])
            if hasattr(response["headers"], "get_all")
            else []
        )
    )
    findings.extend(
        _probe_reflection(
            url,
            XSS_PAYLOAD,
            "XSS"
        )
    )
    findings.extend(
        _probe_sql_errors(
            url
        )
    )

    return {
        "findings": findings
    }


def _security_header_findings(
    url,
    headers
):
    findings = []

    for header, rule in SECURITY_HEADERS.items():
        if header not in headers:
            findings.append(
                _finding(
                    "Security Headers",
                    rule["severity"],
                    f"Missing {header} header.",
                    url,
                    "Header was not present in the response.",
                    rule["recommendation"],
                )
            )

    csp = headers.get(
        "content-security-policy",
        ""
    ).lower()
    if csp and (
        "unsafe-inline" in csp
        or "*" in csp
    ):
        findings.append(
            _finding(
                "Security Headers",
                "Medium",
                "Content-Security-Policy is permissive.",
                url,
                headers.get("content-security-policy"),
                "Remove broad wildcards and unsafe-inline where possible.",
            )
        )

    return findings


def _cookie_findings(
    url,
    set_cookie_headers
):
    findings = []

    for header in set_cookie_headers:
        cookie = SimpleCookie()
        try:
            cookie.load(
                header
            )
        except Exception:
            continue

        for name, morsel in cookie.items():
            lower_header = header.lower()

            if "secure" not in lower_header:
                findings.append(
                    _finding(
                        "Cookie Issues",
                        "Medium",
                        f"Cookie {name} is missing Secure.",
                        url,
                        header,
                        "Set the Secure attribute for cookies sent over HTTPS.",
                    )
                )
            if "httponly" not in lower_header:
                findings.append(
                    _finding(
                        "Cookie Issues",
                        "Medium",
                        f"Cookie {name} is missing HttpOnly.",
                        url,
                        header,
                        "Set HttpOnly for session or authentication cookies.",
                    )
                )
            if "samesite" not in lower_header:
                findings.append(
                    _finding(
                        "Cookie Issues",
                        "Low",
                        f"Cookie {name} is missing SameSite.",
                        url,
                        header,
                        "Set SameSite=Lax or SameSite=Strict unless cross-site usage is required.",
                    )
                )

    return findings


def _probe_reflection(
    url,
    payload,
    category
):
    probe_url = _url_with_probe(
        url,
        "testpilot_xss",
        payload
    )

    try:
        response = _http_get(
            probe_url
        )
    except Exception:
        return []

    if payload in response["body"]:
        return [
            _finding(
                category,
                "High",
                "Reflected XSS probe was echoed by the page.",
                probe_url,
                "Probe payload appeared unescaped in the response body.",
                "HTML-encode reflected input and enforce a restrictive CSP.",
            )
        ]

    return []


def _probe_sql_errors(
    url
):
    probe_url = _url_with_probe(
        url,
        "testpilot_sql",
        SQL_PAYLOAD
    )

    try:
        response = _http_get(
            probe_url
        )
    except Exception:
        return []

    body = response["body"].lower()
    if any(signature in body for signature in SQL_ERROR_SIGNATURES):
        return [
            _finding(
                "SQL Injection",
                "High",
                "SQL error signature was exposed after injection probe.",
                probe_url,
                "Database error text was detected in the response.",
                "Use parameterized queries and suppress detailed database errors in responses.",
            )
        ]

    return []


def _http_get(
    url
):
    request = Request(
        url,
        headers={
            "User-Agent": "TestPilot-AI-Security-Scanner",
        }
    )
    context = ssl.create_default_context()

    with urlopen(
        request,
        timeout=20,
        context=context
    ) as response:
        body = response.read().decode(
            "utf-8",
            errors="ignore"
        )
        return {
            "status": response.status,
            "headers": response.headers,
            "body": body,
        }


def _url_with_probe(
    url,
    key,
    value
):
    parsed = urlparse(
        url
    )
    query = parse_qsl(
        parsed.query,
        keep_blank_values=True
    )
    query.append(
        (
            key,
            value
        )
    )

    return urlunparse(
        parsed._replace(
            query=urlencode(query)
        )
    )


def _zap_request(
    path,
    params=None
):
    query = params.copy() if params else {}
    if ZAP_API_KEY:
        query["apikey"] = ZAP_API_KEY

    url = f"{ZAP_BASE_URL}{path}"
    if query:
        url = f"{url}?{urlencode(query)}"

    request = Request(
        url,
        headers={
            "Accept": "application/json",
        }
    )

    with urlopen(
        request,
        timeout=20
    ) as response:
        return json.loads(
            response.read().decode("utf-8")
        )


def _poll_zap_scan(
    path,
    scan_id,
    timeout_seconds
):
    if not scan_id:
        return

    started = time.time()
    while time.time() - started < timeout_seconds:
        status = _zap_request(
            path,
            {
                "scanId": scan_id
            }
        ).get("status")

        if str(status) == "100":
            return

        time.sleep(2)


def _finding_from_zap_alert(
    alert
):
    risk = alert.get(
        "risk",
        "Informational"
    )
    category = _zap_category(
        alert
    )

    return _finding(
        category,
        _severity_from_zap_risk(risk),
        alert.get("alert", "OWASP ZAP alert"),
        alert.get("url", ""),
        alert.get("evidence") or alert.get("description") or "",
        alert.get("solution") or "Review OWASP ZAP evidence and remediate the affected control.",
        source="OWASP ZAP",
        confidence=alert.get("confidence"),
        cwe=alert.get("cweid"),
        zap_plugin_id=alert.get("pluginId"),
    )


def _zap_category(
    alert
):
    text = " ".join(
        [
            alert.get("alert", ""),
            alert.get("name", ""),
            alert.get("description", ""),
        ]
    ).lower()

    if "cross site scripting" in text or "xss" in text:
        return "XSS"
    if "sql injection" in text or "sql" in text:
        return "SQL Injection"
    if "cookie" in text:
        return "Cookie Issues"
    if "header" in text or "content security policy" in text:
        return "Security Headers"

    return "OWASP ZAP"


def _severity_from_zap_risk(
    risk
):
    mapping = {
        "High": "High",
        "Medium": "Medium",
        "Low": "Low",
        "Informational": "Info",
    }

    return mapping.get(
        risk,
        "Info"
    )


def _finding(
    category,
    severity,
    title,
    url,
    evidence,
    recommendation,
    source="TestPilot Security Checks",
    confidence=None,
    cwe=None,
    zap_plugin_id=None,
):
    return {
        "category": category,
        "severity": severity,
        "title": title,
        "url": url,
        "evidence": evidence,
        "recommendation": recommendation,
        "source": source,
        "confidence": confidence,
        "cwe": cwe,
        "zap_plugin_id": zap_plugin_id,
    }


def _dedupe_findings(
    findings
):
    seen = set()
    deduped = []

    for finding in findings:
        key = (
            finding.get("category"),
            finding.get("title"),
            finding.get("url"),
        )

        if key in seen:
            continue

        seen.add(
            key
        )
        deduped.append(
            finding
        )

    return deduped


def _summary(
    findings
):
    return {
        "total": len(findings),
        "high": len([item for item in findings if item["severity"] == "High"]),
        "medium": len([item for item in findings if item["severity"] == "Medium"]),
        "low": len([item for item in findings if item["severity"] == "Low"]),
        "info": len([item for item in findings if item["severity"] == "Info"]),
    }


def _category_status(
    findings,
    category
):
    matching = [
        finding
        for finding in findings
        if finding.get("category") == category
    ]

    if not matching:
        return {
            "status": "PASS",
            "findings": 0,
        }

    return {
        "status": "FAIL",
        "findings": len(matching),
        "highest_severity": _highest_severity(matching),
    }


def _highest_severity(
    findings
):
    order = [
        "High",
        "Medium",
        "Low",
        "Info",
    ]

    for severity in order:
        if any(finding["severity"] == severity for finding in findings):
            return severity

    return "Info"
