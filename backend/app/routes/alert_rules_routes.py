from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.db.database import get_sessionmaker
from app.models.observability_models import (
    AlertRule,
    AlertSeverity,
)
from app.routes.rum_project_isolation import get_project_id_from_rum_api_key


router = APIRouter(prefix="/api/v1")


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class AlertRuleCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=128)
    metric: str = Field(min_length=1, max_length=64)
    operator: str = Field(min_length=1, max_length=8)
    threshold: float
    severity: AlertSeverity
    is_enabled: bool = True
    cooldown_minutes: int = 0


class AlertRuleResponse(BaseModel):
    id: int
    project_id: str
    name: str
    metric: str
    operator: str
    threshold: float
    severity: AlertSeverity
    is_enabled: bool
    cooldown_minutes: int
    created_at: datetime


@router.post("/alert-rules", response_model=AlertRuleResponse)
def create_alert_rule(
    req: AlertRuleCreateRequest,
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        # uniqueness is not specified; allow duplicates by metric/name as long as project isolated.
        now = _utcnow()
        row = AlertRule(
            project_id=project_id,
            name=req.name,
            metric=req.metric,
            operator=req.operator,
            threshold=req.threshold,
            severity=req.severity,
            is_enabled=req.is_enabled,
            cooldown_minutes=req.cooldown_minutes,
            created_at=now,
        )
        session.add(row)
        session.commit()
        session.refresh(row)
        return row


class AlertRuleUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=128)
    metric: Optional[str] = Field(default=None, min_length=1, max_length=64)
    operator: Optional[str] = Field(default=None, min_length=1, max_length=8)
    threshold: Optional[float] = None
    severity: Optional[AlertSeverity] = None
    is_enabled: Optional[bool] = None
    cooldown_minutes: Optional[int] = None


@router.put("/alert-rules/{rule_id}", response_model=AlertRuleResponse)
def update_alert_rule(
    rule_id: int,
    req: AlertRuleUpdateRequest,
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        row = session.query(AlertRule).filter(
            AlertRule.id == rule_id,
            AlertRule.project_id == project_id,
        ).one_or_none()

        if not row:
            raise HTTPException(status_code=404, detail="Rule not found")

        for k, v in req.model_dump(exclude_unset=True).items():
            setattr(row, k, v)

        session.commit()
        session.refresh(row)
        return row


@router.patch("/alert-rules/{rule_id}/disable")
def disable_alert_rule(
    rule_id: int,
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        row = session.query(AlertRule).filter(
            AlertRule.id == rule_id,
            AlertRule.project_id == project_id,
        ).one_or_none()
        if not row:
            raise HTTPException(status_code=404, detail="Rule not found")
        row.is_enabled = False
        session.commit()
        return {"status": "disabled"}


@router.delete("/alert-rules/{rule_id}")
def delete_alert_rule(
    rule_id: int,
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        row = session.query(AlertRule).filter(
            AlertRule.id == rule_id,
            AlertRule.project_id == project_id,
        ).one_or_none()
        if not row:
            raise HTTPException(status_code=404, detail="Rule not found")
        session.delete(row)
        session.commit()
        return {"status": "deleted"}

