from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel

from app.db.database import get_sessionmaker
from app.models.observability_models import HeatmapEvents
from app.routes.rum_project_isolation import get_project_id_from_rum_api_key

router = APIRouter(prefix="/api/v1")


class TopElementRow(BaseModel):
    selector: str
    count: int


@router.get("/heatmap")
def heatmap_overview(
    from_time: Optional[datetime] = Query(default=None),
    to_time: Optional[datetime] = Query(default=None),
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    """Small overview endpoint (optional wrapper for future dashboard).

    Returns total events grouped by kind.
    """

    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        q = session.query(HeatmapEvents.event_kind, HeatmapEvents.id)
        if from_time is not None:
            q = q.filter(HeatmapEvents.timestamp >= from_time)
        if to_time is not None:
            q = q.filter(HeatmapEvents.timestamp <= to_time)

        rows = q.filter(HeatmapEvents.project_id == project_id).all()

    totals: Dict[str, int] = {}
    for kind, _ in rows:
        totals[kind] = totals.get(kind, 0) + 1

    return {"project_id": project_id, "totals": totals}


@router.get("/heatmap/top-elements")
def top_elements(
    limit: int = Query(default=10, ge=1, le=100),
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        rows = (
            session.query(HeatmapEvents.selector, HeatmapEvents.event_kind, HeatmapEvents.id)
            .filter(HeatmapEvents.project_id == project_id)
            .filter(HeatmapEvents.event_kind == "click")
            .group_by(HeatmapEvents.selector, HeatmapEvents.event_kind)
            .order_by(HeatmapEvents.event_kind, HeatmapEvents.selector)
            .all()
        )

    counts: Dict[str, int] = {}
    for selector, _kind, _id in rows:
        counts[selector] = counts.get(selector, 0) + 1

    sorted_rows = sorted(counts.items(), key=lambda kv: kv[1], reverse=True)[:limit]
    return {"top_elements": [{"selector": s, "count": c} for s, c in sorted_rows]}


@router.get("/heatmap/rage-clicks")
def rage_clicks(
    limit: int = Query(default=10, ge=1, le=100),
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        rows = (
            session.query(HeatmapEvents.selector)
            .filter(HeatmapEvents.project_id == project_id)
            .filter(HeatmapEvents.event_kind == "rage_click")
            .all()
        )

    counts: Dict[str, int] = {}
    for (selector,) in rows:
        counts[selector] = counts.get(selector, 0) + 1

    sorted_rows = sorted(counts.items(), key=lambda kv: kv[1], reverse=True)[:limit]
    return {"rage_clicks": [{"selector": s, "count": c} for s, c in sorted_rows]}


@router.get("/heatmap/dead-clicks")
def dead_clicks(
    limit: int = Query(default=10, ge=1, le=100),
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        rows = (
            session.query(HeatmapEvents.selector)
            .filter(HeatmapEvents.project_id == project_id)
            .filter(HeatmapEvents.event_kind == "dead_click")
            .all()
        )

    counts: Dict[str, int] = {}
    for (selector,) in rows:
        counts[selector] = counts.get(selector, 0) + 1

    sorted_rows = sorted(counts.items(), key=lambda kv: kv[1], reverse=True)[:limit]
    return {"dead_clicks": [{"selector": s, "count": c} for s, c in sorted_rows]}


@router.get("/heatmap/scroll-depth")
def scroll_depth(
    project_id: str = Depends(get_project_id_from_rum_api_key),
    limit_events: int = Query(default=5000, ge=100, le=50000),
):
    """Bucket scrollDepth into 25/50/75/100 percent.

    NOTE: payload.scrollDepth is stored in HeatmapEvents.payload JSON text.
    We do a pragmatic in-python bucket calculation from recent events.
    """

    import json

    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        rows = (
            session.query(HeatmapEvents.payload)
            .filter(HeatmapEvents.project_id == project_id)
            .filter(HeatmapEvents.event_kind == "scroll")
            .order_by(HeatmapEvents.timestamp.desc())
            .limit(limit_events)
            .all()
        )

    buckets = {"25": 0, "50": 0, "75": 0, "100": 0}

    def bucket_for(depth: int) -> str:
        # depth is already in spec as percentage integer 0-100
        if depth >= 100:
            return "100"
        if depth >= 75:
            return "75"
        if depth >= 50:
            return "50"
        if depth >= 25:
            return "25"
        return "25"  # collapse small values into 25 bucket

    for (payload_str,) in rows:
        if not payload_str:
            continue
        try:
            payload = json.loads(payload_str)
        except Exception:
            continue
        depth = payload.get("scrollDepth")
        if depth is None:
            continue
        try:
            depth_int = int(depth)
        except Exception:
            continue
        b = bucket_for(depth_int)
        buckets[b] += 1

    return {"project_id": project_id, "buckets": buckets}

