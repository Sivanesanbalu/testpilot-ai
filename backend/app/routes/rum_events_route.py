from __future__ import annotations

import json
from datetime import datetime
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Header, HTTPException, status
from pydantic import BaseModel, Field

from app.db.database import get_sessionmaker
from app.models.observability_models import ApiMetrics, Errors, PageViews, UserEvents, WebVitals
from app.services.api_key_service import validate_api_key

router = APIRouter(prefix="/api/v1")


class RumEventBase(BaseModel):
    type: str = Field(min_length=1, max_length=64)
    session_id: Optional[str] = Field(default=None, max_length=128)
    user_id: Optional[str] = Field(default=None, max_length=128)
    timestamp: datetime
    page: Optional[str] = Field(default=None, max_length=5000)
    url: Optional[str] = Field(default=None, max_length=5000)
    payload: Dict[str, Any] = Field(default_factory=dict)


class RumEventsRequest(BaseModel):
    project_id: Optional[str] = Field(default=None, max_length=128)
    events: List[RumEventBase] = Field(min_length=1, max_length=100)


class RumSingleEventRequest(BaseModel):
    project_id: Optional[str] = Field(default=None, max_length=128)
    event_type: str = Field(min_length=1, max_length=64)
    page: Optional[str] = Field(default=None, max_length=5000)
    timestamp: datetime
    session_id: Optional[str] = Field(default=None, max_length=128)
    user_id: Optional[str] = Field(default=None, max_length=128)
    url: Optional[str] = Field(default=None, max_length=5000)
    payload: Dict[str, Any] = Field(default_factory=dict)


def _json_payload(payload: Dict[str, Any]) -> Optional[str]:
    if not payload:
        return None
    return json.dumps(payload, ensure_ascii=False, default=str)


def _event_session_id(event: RumEventBase) -> str:
    return event.session_id or "anonymous"


def _normalize_event_type(event_type: str) -> str:
    aliases = {
        "api_error": "api_failure",
        "api_fail": "api_failure",
        "error": "js_error",
        "navigation": "page_view",
        "web_vitals": "web_vital",
    }
    normalized = event_type.strip().lower()
    return aliases.get(normalized, normalized)


def _project_id_from_request(body_project_id: Optional[str], x_rum_api_key: Optional[str]) -> str:
    if x_rum_api_key:
        project_id = validate_api_key(x_rum_api_key)
        if not project_id:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or revoked RUM API key")
        if body_project_id and body_project_id != project_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="RUM API key does not match project_id")
        return project_id

    if not body_project_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="project_id is required")
    return body_project_id


def _single_event_from_payload(req: Dict[str, Any]) -> RumSingleEventRequest:
    payload = dict(req.get("payload") or {})
    known_keys = {"project_id", "event_type", "type", "page", "timestamp", "session_id", "user_id", "url", "payload"}
    for key, value in req.items():
        if key not in known_keys:
            payload[key] = value

    return RumSingleEventRequest(
        project_id=req.get("project_id"),
        event_type=req.get("event_type") or req.get("type"),
        page=req.get("page"),
        timestamp=req.get("timestamp"),
        session_id=req.get("session_id"),
        user_id=req.get("user_id"),
        url=req.get("url"),
        payload=payload,
    )


def _events_from_request(req: Dict[str, Any]) -> tuple[Optional[str], List[RumEventBase]]:
    if "events" in req:
        batch = RumEventsRequest(**req)
        return batch.project_id, [
            RumEventBase(
                **{
                    **event.model_dump(),
                    "type": _normalize_event_type(event.type),
                }
            )
            for event in batch.events
        ]

    single = _single_event_from_payload(req)
    event = RumEventBase(
        type=_normalize_event_type(single.event_type),
        session_id=single.session_id,
        user_id=single.user_id,
        timestamp=single.timestamp,
        page=single.page,
        url=single.url,
        payload=single.payload,
    )
    return single.project_id, [event]


def _store_event(session, project_id: str, event: RumEventBase) -> bool:
    payload = event.payload or {}

    if event.type == "page_view":
        session.add(
            PageViews(
                project_id=project_id,
                session_id=_event_session_id(event),
                user_id=event.user_id,
                url=event.url,
                path=event.page,
                referrer=payload.get("referrer"),
                timestamp=event.timestamp,
                duration_ms=payload.get("duration_ms"),
                status=payload.get("status", "success"),
            )
        )
        return True

    if event.type == "js_error":
        session.add(
            Errors(
                project_id=project_id,
                session_id=event.session_id,
                user_id=event.user_id,
                error_type=payload.get("error_type", "js"),
                message=payload.get("message"),
                stacktrace=payload.get("stacktrace"),
                api_endpoint=None,
                url=event.url or event.page,
                release_version=payload.get("release_version"),
                timestamp=event.timestamp,
                is_fatal=bool(payload.get("is_fatal", False)),
            )
        )
        return True

    if event.type == "api_failure":
        endpoint = payload.get("endpoint") or event.url or event.page
        if not endpoint:
            return False
        session.add(
            ApiMetrics(
                project_id=project_id,
                session_id=event.session_id,
                user_id=event.user_id,
                endpoint=endpoint,
                method=payload.get("method"),
                status_code=payload.get("status_code"),
                request_duration_ms=payload.get("duration_ms"),
                bytes_in=payload.get("bytes_in"),
                bytes_out=payload.get("bytes_out"),
                timestamp=event.timestamp,
            )
        )
        session.add(
            Errors(
                project_id=project_id,
                session_id=event.session_id,
                user_id=event.user_id,
                error_type="api",
                message=payload.get("message"),
                stacktrace=None,
                api_endpoint=endpoint,
                url=event.url,
                release_version=payload.get("release_version"),
                timestamp=event.timestamp,
                is_fatal=False,
            )
        )
        return True

    if event.type == "load_time":
        session.add(
            UserEvents(
                project_id=project_id,
                session_id=_event_session_id(event),
                user_id=event.user_id,
                event_type="load_time",
                name="page_load",
                selector=None,
                location_x=None,
                location_y=None,
                payload=_json_payload(payload),
                timestamp=event.timestamp,
            )
        )
        return True

    if event.type == "web_vital":
        metric_name = str(payload.get("name", "")).upper()
        values: Dict[str, Optional[float]] = {
            "lcp_ms": None,
            "cls_score": None,
            "inp_ms": None,
            "fcp_ms": None,
            "ttfb_ms": None,
        }
        if metric_name == "LCP":
            values["lcp_ms"] = payload.get("value")
        elif metric_name == "CLS":
            values["cls_score"] = payload.get("value")
        elif metric_name == "INP":
            values["inp_ms"] = payload.get("value")
        elif metric_name == "FCP":
            values["fcp_ms"] = payload.get("value")
        elif metric_name == "TTFB":
            values["ttfb_ms"] = payload.get("value")
        else:
            return False

        session.add(
            WebVitals(
                project_id=project_id,
                session_id=event.session_id,
                user_id=event.user_id,
                timestamp=event.timestamp,
                **values,
            )
        )
        return True

    session.add(
        UserEvents(
            project_id=project_id,
            session_id=_event_session_id(event),
            user_id=event.user_id,
            event_type=event.type,
            name=payload.get("name") or payload.get("text") or payload.get("selector") or event.type,
            selector=payload.get("selector"),
            location_x=payload.get("x"),
            location_y=payload.get("y"),
            payload=_json_payload({**payload, "page": event.page, "url": event.url}),
            timestamp=event.timestamp,
        )
    )
    return True


@router.post("/rum/events")
def ingest_rum_events(
    req: Dict[str, Any],
    x_rum_api_key: Optional[str] = Header(default=None, alias="X-RUM-API-KEY"),
):
    """Ingest browser RUM telemetry into PostgreSQL.

    Accepts either:
      - {"project_id":"123","event_type":"click","page":"/dashboard","timestamp":"..."}
      - {"events":[{"type":"click", ...}]} with X-RUM-API-KEY
    """

    try:
        body_project_id, events = _events_from_request(req)
        project_id = _project_id_from_request(body_project_id, x_rum_api_key)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        try:
            accepted = 0
            for event in events:
                if _store_event(session, project_id, event):
                    accepted += 1

            session.commit()
            return {"status": "ok", "project_id": project_id, "accepted": accepted}
        except Exception as e:
            session.rollback()
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
