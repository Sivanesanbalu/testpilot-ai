from __future__ import annotations

import asyncio
import hashlib
import json
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import case, func

from app.db.database import get_sessionmaker
from app.models.observability_models import SlowQueries, Spans, Traces
from app.realtime import emit_to_project
from app.routes.rum_project_isolation import get_project_id_from_rum_api_key


router = APIRouter(prefix="/api/v1")


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _status_from_span(status: str, http_status_code: Optional[int], error_message: Optional[str]) -> str:
    normalized = (status or "ok").lower()
    if error_message or normalized in {"error", "failed", "failure"}:
        return "error"
    if http_status_code and http_status_code >= 500:
        return "error"
    if http_status_code and http_status_code >= 400:
        return "warning"
    return normalized if normalized in {"ok", "warning"} else "ok"


def _serialize_trace(row: Traces) -> Dict[str, Any]:
    return {
        "id": row.id,
        "project_id": row.project_id,
        "trace_id": row.trace_id,
        "root_span_id": row.root_span_id,
        "status": row.status,
        "duration_ms": row.duration_ms,
        "started_at": row.started_at,
        "ended_at": row.ended_at,
        "service_count": row.service_count,
        "span_count": row.span_count,
        "error_count": row.error_count,
        "release_version": row.release_version,
    }


def _serialize_span(row: Spans) -> Dict[str, Any]:
    attributes: Dict[str, Any] = {}
    if row.attributes_json:
        try:
            attributes = json.loads(row.attributes_json)
        except Exception:
            attributes = {}

    return {
        "id": row.id,
        "project_id": row.project_id,
        "trace_id": row.trace_id,
        "span_id": row.span_id,
        "parent_span_id": row.parent_span_id,
        "service_name": row.service_name,
        "operation_name": row.operation_name,
        "span_kind": row.span_kind,
        "status": row.status,
        "duration_ms": row.duration_ms,
        "started_at": row.started_at,
        "ended_at": row.ended_at,
        "http_method": row.http_method,
        "http_status_code": row.http_status_code,
        "db_system": row.db_system,
        "db_statement": row.db_statement,
        "external_url": row.external_url,
        "error_message": row.error_message,
        "release_version": row.release_version,
        "attributes": attributes,
    }


class SpanIngest(BaseModel):
    trace_id: str = Field(min_length=1, max_length=64)
    span_id: str = Field(min_length=1, max_length=64)
    parent_span_id: Optional[str] = Field(default=None, max_length=64)
    service_name: str = Field(min_length=1, max_length=128)
    operation_name: str = Field(min_length=1, max_length=255)
    span_kind: Optional[str] = Field(default=None, max_length=32)
    status: str = Field(default="ok", max_length=32)
    duration_ms: Optional[int] = Field(default=None, ge=0)
    started_at: datetime
    ended_at: Optional[datetime] = None
    http_method: Optional[str] = Field(default=None, max_length=16)
    http_status_code: Optional[int] = None
    db_system: Optional[str] = Field(default=None, max_length=64)
    db_statement: Optional[str] = None
    external_url: Optional[str] = None
    error_message: Optional[str] = None
    release_version: Optional[str] = Field(default=None, max_length=64)
    attributes: Dict[str, Any] = Field(default_factory=dict)


class TraceIngestRequest(BaseModel):
    trace_id: str = Field(min_length=1, max_length=64)
    root_span_id: Optional[str] = Field(default=None, max_length=64)
    release_version: Optional[str] = Field(default=None, max_length=64)
    spans: List[SpanIngest] = Field(min_length=1)


def _refresh_trace_summary(session: Any, project_id: str, trace_id: str, root_span_id: Optional[str], release_version: Optional[str]) -> Traces:
    spans = (
        session.query(Spans)
        .filter(Spans.project_id == project_id, Spans.trace_id == trace_id)
        .all()
    )
    if not spans:
        raise HTTPException(status_code=400, detail="Trace has no spans")

    started_at = min(span.started_at for span in spans)
    ended_values = [span.ended_at for span in spans if span.ended_at is not None]
    ended_at = max(ended_values) if ended_values else None
    duration_ms = None
    if ended_at:
        duration_ms = max(0, int((ended_at - started_at).total_seconds() * 1000))
    else:
        duration_ms = max((span.duration_ms or 0) for span in spans)

    services = {span.service_name for span in spans}
    error_count = sum(1 for span in spans if span.status == "error")
    status = "error" if error_count else "ok"
    root = root_span_id or next((span.span_id for span in spans if not span.parent_span_id), spans[0].span_id)

    existing = (
        session.query(Traces)
        .filter(Traces.project_id == project_id, Traces.trace_id == trace_id)
        .one_or_none()
    )
    if not existing:
        existing = Traces(
            project_id=project_id,
            trace_id=trace_id,
            root_span_id=root,
            status=status,
            duration_ms=duration_ms,
            started_at=started_at,
            ended_at=ended_at,
            service_count=len(services),
            span_count=len(spans),
            error_count=error_count,
            release_version=release_version,
        )
        session.add(existing)
    else:
        existing.root_span_id = root
        existing.status = status
        existing.duration_ms = duration_ms
        existing.started_at = started_at
        existing.ended_at = ended_at
        existing.service_count = len(services)
        existing.span_count = len(spans)
        existing.error_count = error_count
        existing.release_version = release_version or existing.release_version
    return existing


def _record_slow_query(session: Any, project_id: str, span: SpanIngest) -> None:
    if not span.db_statement or (span.duration_ms or 0) < 250:
        return

    query_hash = hashlib.sha256(span.db_statement.encode("utf-8")).hexdigest()[:32]
    existing = (
        session.query(SlowQueries)
        .filter(SlowQueries.project_id == project_id, SlowQueries.query_hash == query_hash)
        .one_or_none()
    )
    if not existing:
        session.add(
            SlowQueries(
                project_id=project_id,
                query_hash=query_hash,
                db_system=span.db_system,
                statement=span.db_statement,
                frequency=1,
                avg_duration_ms=float(span.duration_ms or 0),
                max_duration_ms=span.duration_ms,
                last_seen_at=span.ended_at or span.started_at,
            )
        )
        return

    frequency = existing.frequency + 1
    previous_total = (existing.avg_duration_ms or 0) * existing.frequency
    existing.frequency = frequency
    existing.avg_duration_ms = (previous_total + float(span.duration_ms or 0)) / frequency
    existing.max_duration_ms = max(existing.max_duration_ms or 0, span.duration_ms or 0)
    existing.last_seen_at = span.ended_at or span.started_at


@router.post("/traces")
def ingest_trace(
    req: TraceIngestRequest,
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    session_local = get_sessionmaker()
    with session_local() as session:
        try:
            for span in req.spans:
                status = _status_from_span(span.status, span.http_status_code, span.error_message)
                existing = (
                    session.query(Spans)
                    .filter(
                        Spans.project_id == project_id,
                        Spans.trace_id == span.trace_id,
                        Spans.span_id == span.span_id,
                    )
                    .one_or_none()
                )
                payload = {
                    "parent_span_id": span.parent_span_id,
                    "service_name": span.service_name,
                    "operation_name": span.operation_name,
                    "span_kind": span.span_kind,
                    "status": status,
                    "duration_ms": span.duration_ms,
                    "started_at": span.started_at,
                    "ended_at": span.ended_at,
                    "http_method": span.http_method,
                    "http_status_code": span.http_status_code,
                    "db_system": span.db_system,
                    "db_statement": span.db_statement,
                    "external_url": span.external_url,
                    "error_message": span.error_message,
                    "release_version": span.release_version or req.release_version,
                    "attributes_json": json.dumps(span.attributes, ensure_ascii=False) if span.attributes else None,
                }
                if existing:
                    for key, value in payload.items():
                        setattr(existing, key, value)
                else:
                    session.add(
                        Spans(
                            project_id=project_id,
                            trace_id=span.trace_id,
                            span_id=span.span_id,
                            **payload,
                        )
                    )
                _record_slow_query(session, project_id, span)

            trace = _refresh_trace_summary(session, project_id, req.trace_id, req.root_span_id, req.release_version)
            session.commit()

            payload = _serialize_trace(trace)
            asyncio.get_event_loop().create_task(emit_to_project(project_id, "new_trace", payload))
            if trace.status == "error":
                asyncio.get_event_loop().create_task(emit_to_project(project_id, "trace_error", payload))
            if (trace.duration_ms or 0) >= 1000:
                asyncio.get_event_loop().create_task(emit_to_project(project_id, "slow_span", payload))

            return {"status": "ok", "trace": payload}
        except HTTPException:
            raise
        except Exception as exc:
            session.rollback()
            raise HTTPException(status_code=400, detail=str(exc))


@router.get("/traces")
def list_traces(
    project_id: str = Depends(get_project_id_from_rum_api_key),
    trace_id: Optional[str] = None,
    service: Optional[str] = None,
    status: Optional[str] = None,
    min_duration_ms: Optional[int] = Query(default=None, ge=0),
    errors_only: bool = False,
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
):
    session_local = get_sessionmaker()
    with session_local() as session:
        query = session.query(Traces).filter(Traces.project_id == project_id)
        if trace_id:
            query = query.filter(Traces.trace_id == trace_id)
        if status:
            query = query.filter(Traces.status == status.lower())
        if min_duration_ms is not None:
            query = query.filter(Traces.duration_ms >= min_duration_ms)
        if errors_only:
            query = query.filter(Traces.error_count > 0)
        if service:
            query = query.filter(
                Traces.trace_id.in_(
                    session.query(Spans.trace_id)
                    .filter(Spans.project_id == project_id, Spans.service_name == service)
                    .subquery()
                )
            )

        rows = query.order_by(Traces.started_at.desc()).offset(offset).limit(limit).all()
        total = query.count()
        stats = {
            "total_traces": session.query(func.count(Traces.id)).filter(Traces.project_id == project_id).scalar() or 0,
            "slow_traces": session.query(func.count(Traces.id)).filter(Traces.project_id == project_id, Traces.duration_ms >= 1000).scalar() or 0,
            "failed_traces": session.query(func.count(Traces.id)).filter(Traces.project_id == project_id, Traces.error_count > 0).scalar() or 0,
            "avg_trace_duration_ms": int(session.query(func.avg(Traces.duration_ms)).filter(Traces.project_id == project_id).scalar() or 0),
        }
        return {"traces": [_serialize_trace(row) for row in rows], "total": total, "limit": limit, "offset": offset, "stats": stats}


@router.get("/traces/{trace_id}")
def get_trace_detail(
    trace_id: str,
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    session_local = get_sessionmaker()
    with session_local() as session:
        trace = session.query(Traces).filter(Traces.project_id == project_id, Traces.trace_id == trace_id).one_or_none()
        if not trace:
            raise HTTPException(status_code=404, detail="Trace not found")
        spans = (
            session.query(Spans)
            .filter(Spans.project_id == project_id, Spans.trace_id == trace_id)
            .order_by(Spans.started_at.asc())
            .all()
        )
        slowest = max(spans, key=lambda span: span.duration_ms or 0, default=None)
        errored = [span for span in spans if span.status == "error"]
        rca = {
            "root_cause": (
                f"{errored[0].operation_name} failed in {errored[0].service_name}: {errored[0].error_message or 'span status error'}"
                if errored
                else (
                    f"Slowest operation is {slowest.operation_name} in {slowest.service_name} at {slowest.duration_ms}ms"
                    if slowest and (slowest.duration_ms or 0) >= 1000
                    else "No critical bottleneck detected for this trace."
                )
            ),
            "affected_service": errored[0].service_name if errored else (slowest.service_name if slowest else None),
            "impact": "Trace-aware RCA is based on failed spans, slow spans, and dependency timing.",
        }
        return {"trace": _serialize_trace(trace), "spans": [_serialize_span(span) for span in spans], "ai_root_cause": rca}


@router.get("/spans")
def list_spans(
    project_id: str = Depends(get_project_id_from_rum_api_key),
    trace_id: Optional[str] = None,
    service: Optional[str] = None,
    status: Optional[str] = None,
    min_duration_ms: Optional[int] = Query(default=None, ge=0),
    limit: int = Query(default=100, ge=1, le=500),
):
    session_local = get_sessionmaker()
    with session_local() as session:
        query = session.query(Spans).filter(Spans.project_id == project_id)
        if trace_id:
            query = query.filter(Spans.trace_id == trace_id)
        if service:
            query = query.filter(Spans.service_name == service)
        if status:
            query = query.filter(Spans.status == status.lower())
        if min_duration_ms is not None:
            query = query.filter(Spans.duration_ms >= min_duration_ms)
        rows = query.order_by(Spans.started_at.desc()).limit(limit).all()
        return {"spans": [_serialize_span(row) for row in rows], "limit": limit}


@router.get("/services")
def list_services(project_id: str = Depends(get_project_id_from_rum_api_key)):
    session_local = get_sessionmaker()
    with session_local() as session:
        rows = (
            session.query(
                Spans.service_name,
                func.count(Spans.id),
                func.avg(Spans.duration_ms),
                func.sum(case((Spans.status == "error", 1), else_=0)),
            )
            .filter(Spans.project_id == project_id)
            .group_by(Spans.service_name)
            .all()
        )
        return {
            "services": [
                {
                    "service_name": name,
                    "span_count": count,
                    "avg_duration_ms": int(avg or 0),
                    "error_count": int(errors or 0),
                }
                for name, count, avg, errors in rows
            ]
        }


@router.get("/dependencies")
def service_dependencies(project_id: str = Depends(get_project_id_from_rum_api_key)):
    session_local = get_sessionmaker()
    with session_local() as session:
        spans = session.query(Spans).filter(Spans.project_id == project_id).all()
        by_trace: Dict[str, Dict[str, Spans]] = {}
        for span in spans:
            by_trace.setdefault(span.trace_id, {})[span.span_id] = span

        edges: Dict[tuple[str, str], Dict[str, Any]] = {}
        nodes = {span.service_name for span in spans}
        for trace_spans in by_trace.values():
            for span in trace_spans.values():
                if not span.parent_span_id:
                    continue
                parent = trace_spans.get(span.parent_span_id)
                if not parent or parent.service_name == span.service_name:
                    continue
                key = (parent.service_name, span.service_name)
                edge = edges.setdefault(key, {"source": key[0], "target": key[1], "count": 0, "avg_duration_ms": 0})
                edge["count"] += 1
                edge["avg_duration_ms"] += span.duration_ms or 0

        for edge in edges.values():
            edge["avg_duration_ms"] = int(edge["avg_duration_ms"] / max(edge["count"], 1))

        return {"nodes": [{"id": node, "label": node} for node in sorted(nodes)], "edges": list(edges.values())}


@router.get("/slow-queries")
def slow_queries(project_id: str = Depends(get_project_id_from_rum_api_key), limit: int = Query(default=20, ge=1, le=100)):
    session_local = get_sessionmaker()
    with session_local() as session:
        rows = (
            session.query(SlowQueries)
            .filter(SlowQueries.project_id == project_id)
            .order_by(SlowQueries.max_duration_ms.desc())
            .limit(limit)
            .all()
        )
        return {
            "slow_queries": [
                {
                    "db_system": row.db_system,
                    "statement": row.statement,
                    "frequency": row.frequency,
                    "avg_duration_ms": int(row.avg_duration_ms or 0),
                    "max_duration_ms": row.max_duration_ms,
                    "last_seen_at": row.last_seen_at,
                }
                for row in rows
            ]
        }
