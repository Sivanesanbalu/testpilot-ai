from __future__ import annotations

from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.db.database import get_sessionmaker
from app.models.observability_models import Alerts, AlertsStatus, AlertSeverity
from app.routes.rum_project_isolation import get_project_id_from_rum_api_key


router = APIRouter(prefix="/api/v1")


class AlertListItem(BaseModel):
    id: int
    project_id: str
    rule_id: int
    severity: AlertSeverity
    status: AlertsStatus
    message: str
    triggered_value: str
    resolved_at: Optional[datetime]
    created_at: datetime


class AlertTrendPoint(BaseModel):
    bucket_start: datetime
    open_count: int
    resolved_count: int


@router.get("/alerts/open", response_model=list[AlertListItem])
def list_open_alerts(project_id: str = Depends(get_project_id_from_rum_api_key)):
    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        rows = (
            session.query(Alerts)
            .filter(Alerts.project_id == project_id, Alerts.status == AlertsStatus.open)
            .order_by(Alerts.created_at.desc())
            .limit(100)
            .all()
        )
        return rows


@router.get("/alerts/resolved", response_model=list[AlertListItem])
def list_resolved_alerts(project_id: str = Depends(get_project_id_from_rum_api_key)):
    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        rows = (
            session.query(Alerts)
            .filter(Alerts.project_id == project_id, Alerts.status == AlertsStatus.resolved)
            .order_by(Alerts.resolved_at.desc())
            .limit(100)
            .all()
        )
        return rows


@router.get("/alerts/critical", response_model=list[AlertListItem])
def list_critical_alerts(project_id: str = Depends(get_project_id_from_rum_api_key)):
    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        rows = (
            session.query(Alerts)
            .filter(
                Alerts.project_id == project_id,
                Alerts.severity == AlertSeverity.critical,
            )
            .order_by(Alerts.created_at.desc())
            .limit(100)
            .all()
        )
        return rows

