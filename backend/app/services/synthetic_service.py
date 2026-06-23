from datetime import datetime
from sqlalchemy.orm import Session

from app.db.database import get_sessionmaker
from app.models.observability_models import (
    SyntheticRuns,
    SyntheticFailures,
    SyntheticExecutionLogs,
    SyntheticStepScreenshots,
)
# 1. Added AI service import
from app.services.ai_root_cause_service import (
    analyze_failure_with_ai,
)

SessionLocal = get_sessionmaker()


def analyze_failure(error_message: str):
    """
    Analyzes the error message to determine root cause, severity, and recommendation.
    Kept as a legacy keyword-based fallback if needed.
    """
    error = error_message.lower()

    if "err_name_not_resolved" in error:
        return {
            "root_cause": "DNS Failure",
            "severity": "HIGH",
            "recommendation": "Verify DNS records and domain availability."
        }

    if "net::err_connection_refused" in error:
        return {
            "root_cause": "Connection Refused",
            "severity": "HIGH",
            "recommendation": "Verify server availability and port accessibility."
        }

    if "net::err_connection_timed_out" in error:
        return {
            "root_cause": "Connection Timeout",
            "severity": "HIGH",
            "recommendation": "Investigate network latency or server responsiveness."
        }

    if "invalid url" in error:
        return {
            "root_cause": "Invalid URL",
            "severity": "HIGH",
            "recommendation": "Provide a valid HTTP/HTTPS URL."
        }

    if "timeout" in error:
        return {
            "root_cause": "Timeout",
            "severity": "MEDIUM",
            "recommendation": "Increase timeout or investigate latency."
        }

    if "ssl" in error or "cert" in error:
        return {
            "root_cause": "SSL Failure",
            "severity": "HIGH",
            "recommendation": "Check SSL certificate validity."
        }

    if "element not found" in error:
        return {
            "root_cause": "Element Not Found",
            "severity": "MEDIUM",
            "recommendation": "Verify selector or page structure."
        }

    if "403" in error:
        return {
            "root_cause": "Access Denied",
            "severity": "HIGH",
            "recommendation": "Verify authentication and permissions."
        }

    if "404" in error:
        return {
            "root_cause": "Page Not Found",
            "severity": "MEDIUM",
            "recommendation": "Verify URL path and route configuration."
        }

    if "500" in error:
        return {
            "root_cause": "Server Error",
            "severity": "HIGH",
            "recommendation": "Investigate backend service logs."
        }

    if "429" in error:
        return {
            "root_cause": "Rate Limited",
            "severity": "MEDIUM",
            "recommendation": "Reduce request frequency or increase limits."
        }

    return {
        "root_cause": "Unidentified",
        "severity": "WARNING",
        "recommendation": "Verify network trace logs."
    }


def create_run(
    project_id: str,
    url: str,
    browser: str,
    status: str,
    duration_ms: int,
    screenshot_path: str | None = None,
    video_path: str | None = None,
):
    db: Session = SessionLocal()

    try:
        run = SyntheticRuns(
            project_id=project_id,
            url=url,
            browser=browser,
            status=status,
            duration_ms=duration_ms,
            screenshot_path=screenshot_path,
            video_path=video_path,
            started_at=datetime.utcnow(),
            completed_at=datetime.utcnow(),
        )

        db.add(run)
        db.commit()
        db.refresh(run)

        return run

    finally:
        db.close()


# Updated update_run signature to handle keyword arguments seamlessly
def update_run(
    run_id: int,
    status: str,
    duration_ms: int,
    screenshot_path: str | None = None,
    video_path: str | None = None,
    ai_summary: str | None = None,
    health_score: str | None = None,
    performance_rating: str | None = None,
    ai_recommendation: str | None = None,
):
    db: Session = SessionLocal()

    try:
        run = (
            db.query(SyntheticRuns)
            .filter(SyntheticRuns.id == run_id)
            .first()
        )

        if not run:
            return None

        run.status = status
        run.duration_ms = duration_ms
        run.completed_at = datetime.utcnow()

        if screenshot_path:
            run.screenshot_path = screenshot_path

        if video_path:
            run.video_path = video_path

        # Updated internal data layer properties matching success telemetry outputs
        if ai_summary:
            run.ai_summary = ai_summary

        if health_score:
            run.health_score = health_score

        if performance_rating:
            run.performance_rating = performance_rating

        if ai_recommendation:
            run.ai_recommendation = ai_recommendation

        db.commit()
        db.refresh(run)

        return run

    finally:
        db.close()


# 2. Updated signature and AI service logic for create_failure
def create_failure(
    run_id: int,
    error_message: str,
    screenshot_path: str | None = None,
    logs: list | None = None,
    failed_requests: list | None = None,
):
    db: Session = SessionLocal()

    try:
        # Calls the AI module with rich context to prevent keyword argument errors
        analysis = analyze_failure_with_ai(
            error_message=error_message,
            logs=logs,
            failed_requests=failed_requests,
        )

        failure = SyntheticFailures(
            run_id=run_id,
            error_message=error_message,
            screenshot_path=screenshot_path,
            root_cause=analysis.get("root_cause"),
            severity=analysis.get("severity"),
            recommendation=analysis.get("recommendation"),
            ai_summary=analysis.get("summary"),
            impact=analysis.get("impact"),
            confidence=analysis.get("confidence"),
            created_at=datetime.utcnow(),
        )

        db.add(failure)
        db.commit()
        db.refresh(failure)

        return failure

    finally:
        db.close()


def get_run(run_id: int):
    db: Session = SessionLocal()

    try:
        return (
            db.query(SyntheticRuns)
            .filter(SyntheticRuns.id == run_id)
            .first()
        )

    finally:
        db.close()


def list_runs(
    project_id: str | None = None,
    limit: int = 100,
):
    db: Session = SessionLocal()

    try:
        query = db.query(SyntheticRuns)

        if project_id:
            query = query.filter(
                SyntheticRuns.project_id == project_id
            )

        return (
            query.order_by(
                SyntheticRuns.id.desc()
            )
            .limit(limit)
            .all()
        )

    finally:
        db.close()


def list_failures(
    run_id: int | None = None,
    limit: int = 100,
):
    db: Session = SessionLocal()

    try:
        query = db.query(SyntheticFailures)

        if run_id:
            query = query.filter(
                SyntheticFailures.run_id == run_id
            )

        return (
            query.order_by(
                SyntheticFailures.id.desc()
            )
            .limit(limit)
            .all()
        )

    finally:
        db.close()


def create_execution_log(
    run_id: int,
    level: str,
    message: str,
):
    db: Session = SessionLocal()

    try:
        log = SyntheticExecutionLogs(
            run_id=run_id,
            log_level=level,
            message=message,
            created_at=datetime.utcnow(),
        )

        db.add(log)
        db.commit()
        db.refresh(log)

        return log

    finally:
        db.close()


def list_execution_logs(
    run_id: int,
):
    db: Session = SessionLocal()

    try:
        return (
            db.query(SyntheticExecutionLogs)
            .filter(
                SyntheticExecutionLogs.run_id == run_id
            )
            .order_by(
                SyntheticExecutionLogs.id.asc()
            )
            .all()
        )

    finally:
        db.close()


def create_step_screenshot(
    run_id: int,
    step_name: str,
    screenshot_path: str,
):
    db: Session = SessionLocal()

    try:
        screenshot = SyntheticStepScreenshots(
            run_id=run_id,
            step_name=step_name,
            screenshot_path=screenshot_path,
            created_at=datetime.utcnow(),
        )

        db.add(screenshot)
        db.commit()
        db.refresh(screenshot)

        return screenshot

    finally:
        db.close()


def list_step_screenshots(
    run_id: int,
):
    db: Session = SessionLocal()

    try:
        return (
            db.query(
                SyntheticStepScreenshots
            )
            .filter(
                SyntheticStepScreenshots.run_id == run_id
            )
            .order_by(
                SyntheticStepScreenshots.id.asc()
            )
            .all()
        )

    finally:
        db.close()