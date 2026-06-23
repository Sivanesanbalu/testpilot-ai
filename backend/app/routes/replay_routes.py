from __future__ import annotations

import base64
import gzip
import json
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, Header, HTTPException, status
from pydantic import BaseModel, Field

from app.db.database import get_sessionmaker
from app.models.observability_models import ReplayEvents, ReplaySessions
from app.routes.rum_project_isolation import get_project_id_from_rum_api_key


router = APIRouter(prefix="/api/v1")


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _compress_json_to_base64(data: Any) -> str:
    raw = json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    compressed = gzip.compress(raw)
    return base64.b64encode(compressed).decode("utf-8")


def _decompress_base64_json_from_event_data(encoded: str) -> Any:
    decoded = base64.b64decode(encoded.encode("utf-8"))
    decompressed = gzip.decompress(decoded)
    return json.loads(decompressed.decode("utf-8"))


class ReplaySessionStartEndRequest(BaseModel):
    session_id: str = Field(min_length=1, max_length=128)
    user_id: Optional[str] = Field(default=None, max_length=128)

    page_url: Optional[str] = Field(default=None, max_length=5000)
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None

    duration_ms: Optional[int] = Field(default=None, ge=0)

    browser: Optional[str] = Field(default=None, max_length=64)
    device: Optional[str] = Field(default=None, max_length=64)
    country: Optional[str] = Field(default=None, max_length=64)

    # optionally pass through any client-provided metadata
    metadata: Optional[Dict[str, Any]] = None


class ReplayEventsIngestRequest(BaseModel):
    session_id: str = Field(min_length=1, max_length=128)
    events: List[Dict[str, Any]] = Field(min_length=1)


@router.post("/replay/session/start")
def replay_session_start(
    req: ReplaySessionStartEndRequest,
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    session_local = get_sessionmaker()
    with session_local() as session:
        try:
            created_at = req.started_at or _utcnow()

            existing = (
                session.query(ReplaySessions)
                .filter(ReplaySessions.project_id == project_id, ReplaySessions.session_id == req.session_id)
                .one_or_none()
            )

            if not existing:
                existing = ReplaySessions(
                    project_id=project_id,
                    session_id=req.session_id,
                    user_id=req.user_id,
                    created_at=created_at,
                    clicks_count=0,
                    scrolls_count=0,
                    mouse_moves_count=0,
                    navigations_count=0,
                    metadata_json=None,
                )
                session.add(existing)

            # update metadata
            meta: Dict[str, Any] = {}
            if existing.metadata_json:
                try:
                    meta.update(json.loads(existing.metadata_json))
                except Exception:
                    pass

            meta.update(
                {
                    "page_url": req.page_url,
                    "browser": req.browser,
                    "device": req.device,
                    "country": req.country,
                }
            )
            if req.metadata:
                meta.update(req.metadata)

            existing.user_id = req.user_id if req.user_id is not None else existing.user_id
            existing.created_at = created_at
            existing.metadata_json = json.dumps(meta, ensure_ascii=False)

            session.commit()
            return {"status": "ok", "session_id": req.session_id}
        except Exception as e:
            session.rollback()
            raise HTTPException(status_code=400, detail=str(e))


@router.post("/replay/session/end")
def replay_session_end(
    req: ReplaySessionStartEndRequest,
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    if not req.ended_at and not req.duration_ms:
        # still allow end call with minimal payload, but prefer at least ended_at or duration
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Provide ended_at or duration_ms")

    session_local = get_sessionmaker()
    with session_local() as session:
        try:
            existing = (
                session.query(ReplaySessions)
                .filter(ReplaySessions.project_id == project_id, ReplaySessions.session_id == req.session_id)
                .one_or_none()
            )
            if not existing:
                # create ended session row if missing
                existing = ReplaySessions(
                    project_id=project_id,
                    session_id=req.session_id,
                    user_id=req.user_id,
                    created_at=req.started_at or _utcnow(),
                    clicks_count=0,
                    scrolls_count=0,
                    mouse_moves_count=0,
                    navigations_count=0,
                    metadata_json=None,
                )
                session.add(existing)

            meta: Dict[str, Any] = {}
            if existing.metadata_json:
                try:
                    meta.update(json.loads(existing.metadata_json))
                except Exception:
                    pass

            if req.ended_at:
                meta["ended_at"] = req.ended_at.isoformat()
            if req.duration_ms is not None:
                meta["duration_ms"] = req.duration_ms
            if req.page_url is not None:
                meta["page_url"] = req.page_url
            if req.browser is not None:
                meta["browser"] = req.browser
            if req.device is not None:
                meta["device"] = req.device
            if req.country is not None:
                meta["country"] = req.country
            if req.metadata:
                meta.update(req.metadata)

            existing.user_id = req.user_id if req.user_id is not None else existing.user_id
            existing.metadata_json = json.dumps(meta, ensure_ascii=False)

            session.commit()
            return {"status": "ok", "session_id": req.session_id}
        except Exception as e:
            session.rollback()
            raise HTTPException(status_code=400, detail=str(e))


@router.post("/replay/events")
def ingest_replay_events(
    req: ReplayEventsIngestRequest,
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    session_local = get_sessionmaker()

    # Determine next sequence_number for this session.
    with session_local() as session:
        try:
            if len(req.events) == 0:
                raise HTTPException(status_code=400, detail="events must be non-empty")

            last_seq = (
                session.query(ReplayEvents.sequence_number)
                .filter(ReplayEvents.project_id == project_id, ReplayEvents.session_id == req.session_id)
                .order_by(ReplayEvents.sequence_number.desc())
                .first()
            )
            next_seq = (last_seq[0] + 1) if last_seq else 0

            # best-effort counts (rrweb events vary by frontend integration)
            click_like = 0
            scroll_like = 0
            mouse_like = 0
            nav_like = 0
            for ev in req.events:
                et = ev.get("type") or ev.get("eventType") or ""
                # rrweb typical: 'MouseInteractions', 'Scroll', 'Meta'/'Navigation'
                if "Mouse" in str(et) and ("Interaction" in str(et) or "Clicks" in str(et) or "Click" in str(et)):
                    click_like += 1
                    mouse_like += 1
                elif "Scroll" in str(et):
                    scroll_like += 1
                elif "Navigation" in str(et):
                    nav_like += 1
                else:
                    # also inspect rrweb payload structure
                    if ev.get("data"):
                        payload = ev.get("data")
                        if isinstance(payload, dict):
                            if payload.get("source") in ("mouse", "click"):
                                mouse_like += 1
                            if payload.get("type") in ("click", "mousedown", "mouseup"):
                                click_like += 1

            compressed = _compress_json_to_base64(req.events)

            row = ReplayEvents(
                project_id=project_id,
                session_id=req.session_id,
                sequence_number=next_seq,
                event_type="rrweb_batch",
                event_data=compressed,
            )
            session.add(row)

            # Upsert ReplaySessions metadata counts
            existing = (
                session.query(ReplaySessions)
                .filter(ReplaySessions.project_id == project_id, ReplaySessions.session_id == req.session_id)
                .one_or_none()
            )
            if not existing:
                existing = ReplaySessions(
                    project_id=project_id,
                    session_id=req.session_id,
                    user_id=None,
                    created_at=_utcnow(),
                    clicks_count=0,
                    scrolls_count=0,
                    mouse_moves_count=0,
                    navigations_count=0,
                    metadata_json=None,
                )
                session.add(existing)

            existing.clicks_count = (existing.clicks_count or 0) + click_like
            existing.scrolls_count = (existing.scrolls_count or 0) + scroll_like
            existing.mouse_moves_count = (existing.mouse_moves_count or 0) + mouse_like
            existing.navigations_count = (existing.navigations_count or 0) + nav_like

            session.commit()
            return {"status": "ok", "session_id": req.session_id, "sequence_number": next_seq}
        except HTTPException:
            raise
        except Exception as e:
            session.rollback()
            raise HTTPException(status_code=400, detail=str(e))


class ReplaySessionListItem(BaseModel):
    session_id: str
    user_id: Optional[str]
    created_at: datetime
    duration_ms: Optional[int] = None
    clicks_count: Optional[int] = None
    scrolls_count: Optional[int] = None
    mouse_moves_count: Optional[int] = None
    navigations_count: Optional[int] = None
    country: Optional[str] = None
    browser: Optional[str] = None
    device: Optional[str] = None
    page_url: Optional[str] = None


@router.get("/replay/sessions")
def list_replay_sessions(
    project_id: str = Depends(get_project_id_from_rum_api_key),
    limit: int = 50,
    offset: int = 0,
):
    limit = max(1, min(limit, 200))
    offset = max(0, offset)

    session_local = get_sessionmaker()
    with session_local() as session:
        rows = (
            session.query(ReplaySessions)
            .filter(ReplaySessions.project_id == project_id)
            .order_by(ReplaySessions.created_at.desc())
            .offset(offset)
            .limit(limit)
            .all()
        )

        out: List[Dict[str, Any]] = []
        for r in rows:
            meta = {}
            if r.metadata_json:
                try:
                    meta = json.loads(r.metadata_json)
                except Exception:
                    meta = {}
            out.append(
                {
                    "session_id": r.session_id,
                    "user_id": r.user_id,
                    "created_at": r.created_at,
                    "duration_ms": meta.get("duration_ms"),
                    "clicks_count": r.clicks_count,
                    "scrolls_count": r.scrolls_count,
                    "mouse_moves_count": r.mouse_moves_count,
                    "navigations_count": r.navigations_count,
                    "country": meta.get("country"),
                    "browser": meta.get("browser"),
                    "device": meta.get("device"),
                    "page_url": meta.get("page_url"),
                }
            )

        return {"sessions": out, "limit": limit, "offset": offset}


@router.get("/replay/{session_id}")
def get_replay_session_detail(
    session_id: str,
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    session_local = get_sessionmaker()
    with session_local() as session:
        r = (
            session.query(ReplaySessions)
            .filter(ReplaySessions.project_id == project_id, ReplaySessions.session_id == session_id)
            .one_or_none()
        )
        if not r:
            raise HTTPException(status_code=404, detail="Replay session not found")

        meta: Dict[str, Any] = {}
        if r.metadata_json:
            try:
                meta = json.loads(r.metadata_json)
            except Exception:
                meta = {}

        return {
            "session_id": r.session_id,
            "user_id": r.user_id,
            "created_at": r.created_at,
            "clicks_count": r.clicks_count,
            "scrolls_count": r.scrolls_count,
            "mouse_moves_count": r.mouse_moves_count,
            "navigations_count": r.navigations_count,
            "metadata": meta,
        }


@router.get("/replay/{session_id}/events")
def get_replay_session_events(
    session_id: str,
    project_id: str = Depends(get_project_id_from_rum_api_key),
    # safety valve for very large sessions
    max_batches: int = 500,
):
    max_batches = max(1, min(max_batches, 500))

    session_local = get_sessionmaker()
    with session_local() as session:
        batches = (
            session.query(ReplayEvents)
            .filter(ReplayEvents.project_id == project_id, ReplayEvents.session_id == session_id)
            .order_by(ReplayEvents.sequence_number.asc())
            .limit(max_batches)
            .all()
        )
        if not batches:
            raise HTTPException(status_code=404, detail="Replay events not found")

        events: List[Dict[str, Any]] = []
        for b in batches:
            decoded = _decompress_base64_json_from_event_data(b.event_data)
            # we stored req.events list in each batch
            if isinstance(decoded, list):
                events.extend(decoded)
            else:
                # in case we later change encoding
                events.append(decoded)

        return {"session_id": session_id, "events": events}

