from __future__ import annotations

import asyncio
from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import and_, func

from app.routes.rum_project_isolation import get_project_id_from_rum_api_key
from app.db.database import get_sessionmaker
from app.models.observability_models import Sessions, SessionStatus

from app.realtime import emit_to_project


router = APIRouter(prefix="/api/v1")


class RumSessionStartRequest(BaseModel):
    session_id: str = Field(min_length=1, max_length=128)
    user_id: Optional[str] = Field(default=None, max_length=128)
    user_type: Optional[str] = Field(default=None, max_length=32)
    started_at: datetime

    # optional metadata
    browser: Optional[str] = Field(default=None, max_length=64)
    device: Optional[str] = Field(default=None, max_length=64)
    os: Optional[str] = Field(default=None, max_length=64)
    country: Optional[str] = Field(default=None, max_length=64)
    region: Optional[str] = Field(default=None, max_length=64)
    city: Optional[str] = Field(default=None, max_length=64)


class RumSessionEndRequest(BaseModel):
    session_id: str = Field(min_length=1, max_length=128)
    user_id: Optional[str] = Field(default=None, max_length=128)
    ended_at: datetime
    duration_ms: Optional[int] = Field(default=None, ge=0)


class RumHeartbeatRequest(BaseModel):
    session_id: str = Field(min_length=1, max_length=128)
    user_id: Optional[str] = Field(default=None, max_length=128)
    page: Optional[str] = Field(default=None, max_length=5000)
    timestamp: datetime


def _count_active_sessions(session, project_id: str) -> int:
    # 90s window tolerates one missed 30s browser heartbeat.
    cutoff = datetime.utcnow() - timedelta(seconds=90)
    return int(
        session.query(func.count(Sessions.id))
        .filter(
            and_(
                Sessions.project_id == project_id,
                Sessions.status == SessionStatus.active,
                Sessions.last_seen_at >= cutoff,
            )
        )
        .scalar()
        or 0
    )


def _emit_active_users(project_id: str, active_users: int, session_id: str) -> None:
    asyncio.get_event_loop().create_task(
        emit_to_project(
            project_id=project_id,
            event="active_users",
            payload={
                "type": "active_users",
                "active_users": active_users,
                "session_id": session_id,
                "window_seconds": 90,
                "timestamp": datetime.utcnow().isoformat(),
            },
        )
    )


@router.post("/rum/sessions")
def ingest_session(
    req: dict,
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    """Ingest session start/end.

    Payload shape:
      - start: {"type":"start", ...RumSessionStartRequest}
      - end:   {"type":"end",   ...RumSessionEndRequest}
    """

    if not isinstance(req, dict) or "type" not in req:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Missing session type")

    session_type = req.get("type")
    SessionLocal = get_sessionmaker()

    with SessionLocal() as session:
        try:
            if session_type == "start":
                start_req = RumSessionStartRequest(**req)
                row = Sessions(
                    project_id=project_id,
                    session_id=start_req.session_id,
                    user_id=start_req.user_id,
                    user_type=start_req.user_type,
                    status=SessionStatus.active,
                    started_at=start_req.started_at,
                    ended_at=None,
                    duration_ms=None,
                    browser=start_req.browser,
                    device=start_req.device,
                    os=start_req.os,
                    country=start_req.country,
                    region=start_req.region,
                    city=start_req.city,
                )
                # upsert-like behavior: if session_id already exists, update started_at + metadata
                existing = (
                    session.query(Sessions)
                    .filter(Sessions.project_id == project_id, Sessions.session_id == start_req.session_id)
                    .one_or_none()
                )
                if existing:
                    existing.user_id = start_req.user_id
                    existing.user_type = start_req.user_type
                    existing.status = SessionStatus.active
                    existing.started_at = start_req.started_at
                    existing.ended_at = None
                    existing.last_seen_at = start_req.started_at
                    existing.duration_ms = None
                    existing.browser = start_req.browser
                    existing.device = start_req.device
                    existing.os = start_req.os
                    existing.country = start_req.country
                    existing.region = start_req.region
                    existing.city = start_req.city
                else:
                    row.last_seen_at = start_req.started_at
                    session.add(row)

            elif session_type == "end":
                end_req = RumSessionEndRequest(**req)
                # tenant isolated update
                existing = (
                    session.query(Sessions)
                    .filter(Sessions.project_id == project_id, Sessions.session_id == end_req.session_id)
                    .one_or_none()
                )
                if not existing:
                    # if end arrives first, create a ended session row (still tenant isolated)
                    existing = Sessions(
                        project_id=project_id,
                        session_id=end_req.session_id,
                        user_id=end_req.user_id,
                        user_type=None,
                        status=SessionStatus.ended,
                        started_at=end_req.ended_at,
                        ended_at=end_req.ended_at,
                        last_seen_at=end_req.ended_at,
                        duration_ms=end_req.duration_ms,
                    )
                    session.add(existing)
                else:
                    existing.user_id = end_req.user_id if end_req.user_id is not None else existing.user_id
                    existing.status = SessionStatus.ended
                    existing.ended_at = end_req.ended_at
                    existing.last_seen_at = end_req.ended_at
                    existing.duration_ms = end_req.duration_ms

            else:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid session type")

            session.commit()

            # Real-time updates for dashboards.
            if session_type == "start":
                awaitable_event = {
                    "type": "session_started",
                    "session_id": start_req.session_id,
                    "user_id": start_req.user_id,
                    "user_type": start_req.user_type,
                    "started_at": start_req.started_at.isoformat(),
                    "browser": start_req.browser,
                    "device": start_req.device,
                    "os": start_req.os,
                    "country": start_req.country,
                    "region": start_req.region,
                    "city": start_req.city,
                }
                active_users = _count_active_sessions(session, project_id)

                asyncio.get_event_loop().create_task(
                    emit_to_project(
                        project_id=project_id,
                        event="rum_event",
                        payload=awaitable_event,
                    )
                )
                _emit_active_users(project_id, active_users, start_req.session_id)

            elif session_type == "end":
                ended_payload = {
                    "type": "session_ended",
                    "session_id": end_req.session_id,
                    "user_id": end_req.user_id,
                    "ended_at": end_req.ended_at.isoformat(),
                    "duration_ms": end_req.duration_ms,
                }
                active_users = _count_active_sessions(session, project_id)

                asyncio.get_event_loop().create_task(
                    emit_to_project(
                        project_id=project_id,
                        event="rum_event",
                        payload=ended_payload,
                    )
                )
                _emit_active_users(project_id, active_users, end_req.session_id)

            return {"status": "ok", "project_id": project_id, "type": session_type}

        except HTTPException:
            raise
        except Exception as e:
            session.rollback()
            raise HTTPException(status_code=400, detail=str(e))


@router.post("/rum/heartbeat")
def heartbeat_session(
    req: RumHeartbeatRequest,
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    """Update a browser session heartbeat and emit the active user count."""

    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        try:
            existing = (
                session.query(Sessions)
                .filter(Sessions.project_id == project_id, Sessions.session_id == req.session_id)
                .one_or_none()
            )
            if existing:
                existing.user_id = req.user_id if req.user_id is not None else existing.user_id
                existing.status = SessionStatus.active
                existing.last_seen_at = req.timestamp
            else:
                session.add(
                    Sessions(
                        project_id=project_id,
                        session_id=req.session_id,
                        user_id=req.user_id,
                        user_type=None,
                        status=SessionStatus.active,
                        started_at=req.timestamp,
                        ended_at=None,
                        last_seen_at=req.timestamp,
                        duration_ms=None,
                    )
                )

            session.commit()
            active_users = _count_active_sessions(session, project_id)
            _emit_active_users(project_id, active_users, req.session_id)

            return {
                "status": "ok",
                "project_id": project_id,
                "session_id": req.session_id,
                "active_users": active_users,
            }
        except Exception as e:
            session.rollback()
            raise HTTPException(status_code=400, detail=str(e))
