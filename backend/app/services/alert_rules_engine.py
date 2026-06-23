from __future__ import annotations

import asyncio
import json
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional, Tuple

from sqlalchemy import and_, func, or_

from app.db.database import get_sessionmaker
from app.models.observability_models import (
    AlertSeverity,
    AlertRule,
    Alerts,
    AlertsStatus,
    ApiMetrics,
    Errors,
    Incidents,
    IncidentsStatus,
    Sessions,
    WebVitals,
)
from app.realtime import emit_to_project


# -----------------------------
# Metric extraction helpers
# -----------------------------


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _parse_operator(operator: str):
    op = operator.strip()
    if op not in {">", "<", ">=", "<=", "==", "!="}:
        raise ValueError(f"Unsupported operator: {op}")
    return op


def _compare(value: float, operator: str, threshold: float) -> bool:
    op = _parse_operator(operator)

    if op == ">":
        return value > threshold
    if op == "<":
        return value < threshold
    if op == ">=":
        return value >= threshold
    if op == "<=":
        return value <= threshold
    if op == "==":
        return value == threshold
    if op == "!=":
        return value != threshold

    return False


async def evaluate_rules_for_project(project_id: str) -> None:
    """Evaluate all enabled alert rules for a tenant project."""
    SessionLocal = get_sessionmaker()

    with SessionLocal() as session:
        rules = (
            session.query(AlertRule)
            .filter(and_(AlertRule.project_id == project_id, AlertRule.is_enabled.is_(True)))
            .all()
        )

        if not rules:
            return

        now = _utcnow()
        # Keep a simple sliding window in absence of ingestion-defined time windows.
        # 2 minutes gives stable initial signal for web vitals/errors.
        window_start = now - timedelta(minutes=2)

        for rule in rules:
            try:
                triggered_value = await _evaluate_metric(session, project_id, rule, window_start)
                if triggered_value is None:
                    continue

                # cooldown is applied per rule+project+metric; we compute last open alert time.
                last_alert = (
                    session.query(Alerts)
                    .filter(
                        and_(
                            Alerts.project_id == project_id,
                            Alerts.rule_id == rule.id,
                            Alerts.status.in_([AlertsStatus.open, AlertsStatus.acknowledged]),
                        )
                    )
                    .order_by(Alerts.created_at.desc())
                    .first()
                )

                in_cooldown = False
                if last_alert and rule.cooldown_minutes:
                    cutoff = last_alert.created_at + timedelta(minutes=rule.cooldown_minutes)
                    in_cooldown = now < cutoff

                is_triggering = _compare(
                    value=float(triggered_value),
                    operator=rule.operator,
                    threshold=float(rule.threshold),
                )

                if is_triggering:
                    if in_cooldown:
                        continue

                    # Create/keep history row: open if not already open.
                    existing_open = (
                        session.query(Alerts)
                        .filter(
                            and_(
                                Alerts.project_id == project_id,
                                Alerts.rule_id == rule.id,
                                Alerts.status == AlertsStatus.open,
                            )
                        )
                        .order_by(Alerts.created_at.desc())
                        .first()
                    )

                    if existing_open:
                        # Update triggered_value/message lightly.
                        existing_open.triggered_value = str(triggered_value)
                        existing_open.message = rule.name
                        session.commit()
                    else:
                        title = _default_alert_title(rule.metric)
                        alert = Alerts(
                            project_id=project_id,
                            rule_id=rule.id,
                            severity=rule.severity,
                            status=AlertsStatus.open,
                            message=title,
                            triggered_value=str(triggered_value),
                            resolved_at=None,
                            created_at=now,
                        )
                        session.add(alert)
                        session.flush()  # alert.id
                        session.commit()

                        # Emit realtime notification.
                        await emit_to_project(
                            project_id=project_id,
                            event="new_alert",
                            payload={
                                "id": alert.id,
                                "project_id": alert.project_id,
                                "rule_id": alert.rule_id,
                                "severity": alert.severity.value,
                                "status": alert.status.value,
                                "message": alert.message,
                                "triggered_value": triggered_value,
                                "created_at": alert.created_at.isoformat(),
                                "resolved_at": None,
                            },
                        )

                        if rule.severity == AlertSeverity.critical:
                            await _maybe_create_incident(session, alert)

                else:
                    # If there is an open/acknowledged alert, resolve it.
                    open_row = (
                        session.query(Alerts)
                        .filter(
                            and_(
                                Alerts.project_id == project_id,
                                Alerts.rule_id == rule.id,
                                Alerts.status.in_([AlertsStatus.open, AlertsStatus.acknowledged]),
                                Alerts.resolved_at.is_(None),
                            )
                        )
                        .order_by(Alerts.created_at.desc())
                        .first()
                    )

                    if open_row:
                        open_row.status = AlertsStatus.resolved
                        open_row.resolved_at = now
                        session.commit()

                        # Emit resolved state.
                        await emit_to_project(
                            project_id=project_id,
                            event="alert_resolved",
                            payload={
                                "id": open_row.id,
                                "project_id": open_row.project_id,
                                "rule_id": open_row.rule_id,
                                "severity": open_row.severity.value,
                                "status": open_row.status.value,
                                "message": open_row.message,
                                "triggered_value": open_row.triggered_value,
                                "created_at": open_row.created_at.isoformat(),
                                "resolved_at": open_row.resolved_at.isoformat(),
                            },
                        )

            except Exception:
                session.rollback()
                # swallow to keep evaluation loop alive
                continue


def _default_alert_title(metric: str) -> str:
    m = (metric or "").strip().lower()
    if m == "lcp":
        return "Performance Degradation"
    if m == "ttfb":
        return "Slow Response"
    if m == "error_rate":
        return "High Error Rate"
    return "Alert Triggered"


async def _maybe_create_incident(session, alert: Alerts) -> None:
    # Create incident only once per alert open.
    existing = (
        session.query(Incidents)
        .filter(and_(Incidents.project_id == alert.project_id, Incidents.alert_id == alert.id))
        .one_or_none()
    )
    if existing:
        return

    now = _utcnow()
    incident = Incidents(
        project_id=alert.project_id,
        alert_id=alert.id,
        severity=alert.severity.value,
        status=IncidentsStatus.open,
        title=alert.message,
        description=f"Critical alert: rule_id={alert.rule_id}",
        created_at=now,
        resolved_at=None,
    )
    session.add(incident)
    session.commit()

    await emit_to_project(
        project_id=alert.project_id,
        event="incident_created",
        payload={
            "id": incident.id,
            "project_id": incident.project_id,
            "alert_id": incident.alert_id,
            "severity": incident.severity,
            "status": incident.status.value,
            "title": incident.title,
            "created_at": incident.created_at.isoformat(),
            "resolved_at": None,
        },
    )


async def _evaluate_metric(session, project_id: str, rule: AlertRule, window_start: datetime) -> Optional[float]:
    metric = (rule.metric or "").strip().lower()

    # All metrics returned as float.
    if metric == "error rate":
        metric = "error_rate"

    if metric == "error_rate":
        # error_rate = errors / total_errors+success? We don't have success counts.
        # Approx: fatal errors / total sessions in window.
        total_sessions = session.query(func.count(Sessions.id)).filter(
            and_(Sessions.project_id == project_id, Sessions.started_at >= window_start)
        ).scalar() or 0

        if total_sessions == 0:
            return None

        error_count = session.query(func.count(Errors.id)).filter(
            and_(Errors.project_id == project_id, Errors.timestamp >= window_start)
        ).scalar() or 0

        return (error_count / float(total_sessions)) * 100.0

    if metric == "lcp":
        # Use max LCP as worst-case signal in window.
        row = (
            session.query(func.max(WebVitals.lcp_ms))
            .filter(and_(WebVitals.project_id == project_id, WebVitals.timestamp >= window_start))
            .one()
        )
        return float(row[0]) if row[0] is not None else None

    if metric == "cls":
        row = (
            session.query(func.max(WebVitals.cls_score))
            .filter(and_(WebVitals.project_id == project_id, WebVitals.timestamp >= window_start))
            .one()
        )
        return float(row[0]) if row[0] is not None else None

    if metric == "inp":
        row = (
            session.query(func.max(WebVitals.inp_ms))
            .filter(and_(WebVitals.project_id == project_id, WebVitals.timestamp >= window_start))
            .one()
        )
        return float(row[0]) if row[0] is not None else None

    if metric == "ttfb":
        row = (
            session.query(func.max(WebVitals.ttfb_ms))
            .filter(and_(WebVitals.project_id == project_id, WebVitals.timestamp >= window_start))
            .one()
        )
        return float(row[0]) if row[0] is not None else None

    if metric == "fcp":
        row = (
            session.query(func.max(WebVitals.fcp_ms))
            .filter(and_(WebVitals.project_id == project_id, WebVitals.timestamp >= window_start))
            .one()
        )
        return float(row[0]) if row[0] is not None else None

    if metric == "active users drop":
        metric = "active_users_drop"

    if metric == "active_users_drop":
        # Simple delta: compare ended/active in last window vs previous window.
        # Without full active computation, use sessions started in previous 2m.
        now = _utcnow()
        prev_start = now - timedelta(minutes=4)
        prev_end = now - timedelta(minutes=2)

        cur = session.query(func.count(Sessions.id)).filter(
            and_(Sessions.project_id == project_id, Sessions.started_at >= window_start)
        ).scalar() or 0
        prev = session.query(func.count(Sessions.id)).filter(
            and_(Sessions.project_id == project_id, Sessions.started_at >= prev_start, Sessions.started_at < prev_end)
        ).scalar() or 0

        if prev == 0:
            return None

        drop_pct = ((prev - cur) / float(prev)) * 100.0
        return float(drop_pct)

    if metric in {"api failure", "api_error_rate", "api_error_rate%", "api_failures"}:
        # Approx: failures = api_metrics where status_code >= 500.
        total = session.query(func.count(ApiMetrics.id)).filter(
            and_(ApiMetrics.project_id == project_id, ApiMetrics.timestamp >= window_start)
        ).scalar() or 0
        if total == 0:
            return None

        failures = session.query(func.count(ApiMetrics.id)).filter(
            and_(ApiMetrics.project_id == project_id, ApiMetrics.timestamp >= window_start, ApiMetrics.status_code >= 500)
        ).scalar() or 0

        return (failures / float(total)) * 100.0

    # Unknown metric
    return None


async def evaluate_rules() -> None:
    """Evaluate enabled rules for all projects."""
    SessionLocal = get_sessionmaker()

    with SessionLocal() as session:
        projects = (
            session.query(AlertRule.project_id).filter(AlertRule.is_enabled.is_(True)).distinct().all()
        )

    for (pid,) in projects:
        try:
            await evaluate_rules_for_project(str(pid))
        except Exception:
            continue


async def start_rules_engine(stop_event: asyncio.Event, interval_seconds: int = 30) -> None:
    """Run evaluate_rules() every interval seconds until stop_event is set."""
    # initial run immediately
    while not stop_event.is_set():
        try:
            await evaluate_rules()
        except Exception:
            pass

        try:
            await asyncio.wait_for(stop_event.wait(), timeout=interval_seconds)
        except asyncio.TimeoutError:
            continue

