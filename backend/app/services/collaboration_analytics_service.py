from datetime import datetime, timezone

from app.services.firebase_service import db, get_reports


TEST_DIMENSIONS = (
    ("functional_testing", "Functional"),
    ("api_testing", "API"),
    ("database_testing", "Database"),
    ("graphql_testing", "GraphQL"),
    ("websocket_testing", "WebSocket"),
    ("contract_testing", "Contract"),
    ("cross_browser_testing", "Cross Browser"),
    ("mobile_testing", "Mobile"),
    ("automation_testing", "Automation"),
    ("ui_testing", "Visual UI"),
    ("regression_testing", "Regression"),
    ("security_testing", "Security"),
    ("performance", "Performance"),
    ("accessibility", "Accessibility"),
    ("chaos_engineering", "Chaos"),
    ("production_monitoring", "Production Monitoring"),
    ("synthetic_monitoring", "Synthetic Monitoring"),
    ("real_user_monitoring", "RUM"),
)


def get_collaboration_assignments(
    project_id: str | None = None,
    status: str | None = None,
):
    assignments = []
    docs = db.collection("assignments").stream()

    for doc in docs:
        item = doc.to_dict()
        item["id"] = doc.id

        if project_id and item.get("project_id") != project_id:
            continue

        if status and item.get("status") != status:
            continue

        assignments.append(item)

    assignments.sort(
        key=lambda item: (
            item.get("status") == "done",
            item.get("due_date") or "9999-12-31",
            item.get("created_at") or "",
        )
    )

    return {
        "items": assignments,
        "total": len(assignments),
        "open": sum(
            1
            for item in assignments
            if item.get("status") != "done"
        ),
    }


def create_collaboration_assignment(data: dict):
    now = _now()
    assignment = {
        "project_id": data.get("project_id") or "default",
        "report_id": data.get("report_id"),
        "title": data.get("title") or "Review QA finding",
        "description": data.get("description") or "",
        "assignee": data.get("assignee") or "Unassigned",
        "priority": data.get("priority") or "Medium",
        "status": data.get("status") or "open",
        "due_date": data.get("due_date"),
        "created_at": now,
        "updated_at": now,
    }

    doc_ref = db.collection("assignments").document()
    doc_ref.set(assignment)
    assignment["id"] = doc_ref.id

    return assignment


def update_collaboration_assignment(
    assignment_id: str,
    data: dict,
):
    allowed_fields = {
        "title",
        "description",
        "assignee",
        "priority",
        "status",
        "due_date",
        "report_id",
        "project_id",
    }
    updates = {
        key: value
        for key, value in data.items()
        if key in allowed_fields
    }
    updates["updated_at"] = _now()

    db.collection("assignments").document(assignment_id).update(updates)

    return {
        "status": "updated",
        "assignment_id": assignment_id,
        "updates": updates,
    }


def get_quality_analytics(project_id: str | None = None):
    reports = get_reports()

    if project_id:
        reports = [
            report
            for report in reports
            if report.get("project_id") == project_id
        ]

    reports = sorted(
        reports,
        key=lambda report: report.get("created_at", ""),
    )

    return {
        "coverage_analytics": _coverage_analytics(reports),
        "historical_trends": _historical_trends(reports),
        "release_risk_prediction": _release_risk_prediction(reports),
        "report_count": len(reports),
        "generated_at": _now(),
    }


def _coverage_analytics(reports):
    latest = reports[-1] if reports else {}
    dimension_items = []

    for key, label in TEST_DIMENSIONS:
        runs = sum(
            1
            for report in reports
            if report.get(key)
        )
        latest_status = _dimension_status(latest.get(key))
        dimension_items.append({
            "key": key,
            "label": label,
            "covered": bool(latest.get(key)),
            "runs": runs,
            "latest_status": latest_status,
        })

    covered = [
        item
        for item in dimension_items
        if item["covered"]
    ]
    coverage_percent = round(
        len(covered) / len(TEST_DIMENSIONS) * 100
    ) if TEST_DIMENSIONS else 0

    return {
        "coverage_percent": coverage_percent,
        "covered_dimensions": len(covered),
        "total_dimensions": len(TEST_DIMENSIONS),
        "dimensions": dimension_items,
        "gaps": [
            item
            for item in dimension_items
            if not item["covered"]
        ],
    }


def _historical_trends(reports):
    points = [
        {
            "id": report.get("id"),
            "date": report.get("created_at") or report.get("generated_at"),
            "website": report.get("website"),
            "score": report.get("overall_score") or 0,
            "grade": report.get("grade") or "-",
            "bugs": _bug_count(report),
            "accessibility_issues": (
                report.get("accessibility", {}).get("total_issues")
                or 0
            ),
            "failed_dimensions": _failed_dimensions(report),
        }
        for report in reports
    ]

    latest = points[-1] if points else {}
    previous = points[-2] if len(points) > 1 else {}

    return {
        "points": points[-20:],
        "score_delta": (
            latest.get("score", 0) - previous.get("score", 0)
            if previous
            else 0
        ),
        "bug_delta": (
            latest.get("bugs", 0) - previous.get("bugs", 0)
            if previous
            else 0
        ),
        "best_score": max(
            [point["score"] for point in points],
            default=0,
        ),
        "worst_score": min(
            [point["score"] for point in points],
            default=0,
        ),
    }


def _release_risk_prediction(reports):
    latest = reports[-1] if reports else {}
    recent = reports[-5:]
    average_score = round(
        sum(report.get("overall_score") or 0 for report in recent)
        / len(recent)
    ) if recent else 0
    latest_score = latest.get("overall_score") or average_score
    bug_count = _bug_count(latest)
    failed_dimensions = _failed_dimensions(latest)
    security_high = (
        latest.get("security_testing", {})
        .get("summary", {})
        .get("high", 0)
    )
    accessibility_issues = (
        latest.get("accessibility", {})
        .get("total_issues", 0)
    )
    trend = _historical_trends(reports)

    risk_score = 100 - latest_score
    risk_score += min(25, bug_count * 4)
    risk_score += min(25, len(failed_dimensions) * 5)
    risk_score += min(20, security_high * 10)
    risk_score += min(15, accessibility_issues * 2)

    if trend["score_delta"] < 0:
        risk_score += min(15, abs(trend["score_delta"]))

    risk_score = max(0, min(100, risk_score))

    if risk_score >= 70:
        level = "High"
        recommendation = "Hold release until critical failures and blockers are resolved."
    elif risk_score >= 40:
        level = "Medium"
        recommendation = "Release behind controls after owners review open risks."
    else:
        level = "Low"
        recommendation = "Release risk is acceptable based on current report history."

    return {
        "risk_score": risk_score,
        "risk_level": level,
        "recommendation": recommendation,
        "confidence": min(95, 45 + len(reports) * 10),
        "drivers": _risk_drivers(
            latest_score,
            bug_count,
            failed_dimensions,
            security_high,
            accessibility_issues,
            trend["score_delta"],
        ),
        "latest_score": latest_score,
        "average_recent_score": average_score,
    }


def _risk_drivers(
    latest_score,
    bug_count,
    failed_dimensions,
    security_high,
    accessibility_issues,
    score_delta,
):
    drivers = []

    if latest_score < 80:
        drivers.append("Latest quality score is below release target.")
    if bug_count:
        drivers.append(f"{bug_count} bugs are still present.")
    if failed_dimensions:
        drivers.append(
            f"{len(failed_dimensions)} test dimensions need attention."
        )
    if security_high:
        drivers.append(f"{security_high} high security findings detected.")
    if accessibility_issues:
        drivers.append(
            f"{accessibility_issues} accessibility issues detected."
        )
    if score_delta < 0:
        drivers.append("Quality score is trending downward.")

    return drivers or [
        "No major risk drivers detected in the latest report."
    ]


def _dimension_status(value):
    if not value:
        return "Not run"

    status = value.get("status") if isinstance(value, dict) else None

    return status or "Captured"


def _failed_dimensions(report):
    failed = []

    for key, label in TEST_DIMENSIONS:
        value = report.get(key)

        if not isinstance(value, dict):
            continue

        status = str(value.get("status") or "").upper()

        if status in {"FAIL", "FAILED", "ERROR"}:
            failed.append(label)
        elif value.get("failed", 0):
            failed.append(label)

    return failed


def _bug_count(report):
    bugs = report.get("bugs") or {}

    if isinstance(bugs, dict):
        return (
            bugs.get("summary", {}).get("total_bugs")
            or bugs.get("summary", {}).get("total")
            or len(bugs.get("bugs_found") or [])
        )

    if isinstance(bugs, list):
        return len(bugs)

    return 0


def _now():
    return datetime.now(timezone.utc).isoformat()
