from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.db.database import get_sessionmaker
from app.models.observability_models import HeatmapEvents
from app.routes.rum_project_isolation import get_project_id_from_rum_api_key

router = APIRouter(prefix="/api/v1")


class RumHeatmapEventRequest(BaseModel):
    session_id: str = Field(min_length=1, max_length=128)
    user_id: Optional[str] = Field(default=None, max_length=128)

    # click/scroll/hover/rage/dead
    event_type: str = Field(min_length=1, max_length=32)

    # coordinates (client viewport)
    x: int = Field(ge=0, le=1000000)
    y: int = Field(ge=0, le=1000000)

    # selector/text
    selector: str = Field(min_length=1, max_length=5000)
    text: Optional[str] = Field(default=None, max_length=5000)

    # page
    page: Optional[str] = Field(default=None, max_length=5000)

    # scroll tracking
    scrollDepth: Optional[int] = Field(default=None, ge=0, le=100000)

    created_at: Optional[datetime] = None


@router.post("/rum/heatmap")
def ingest_heatmap_event(
    req: Dict[str, Any],
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    """Ingest real user heatmap events.

    Expected payload keys (from browser SDK):
      - session_id, user_id
      - event_type: click/scroll/hover/rage_click/dead_click
      - x, y
      - selector, text
      - page
      - scrollDepth
    """

    try:
        # allow flexible incoming keys but validate minimum required fields
        event_req = RumHeatmapEventRequest(**req)
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    created_at = event_req.created_at or datetime.utcnow()

    payload: Dict[str, Any] = {}
    if event_req.text is not None:
        payload["text"] = event_req.text
    if event_req.page is not None:
        payload["page"] = event_req.page
    if event_req.scrollDepth is not None:
        payload["scrollDepth"] = event_req.scrollDepth

    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        try:
            row = HeatmapEvents(
                project_id=project_id,
                session_id=event_req.session_id,
                user_id=event_req.user_id,
                page=event_req.page,
                selector=event_req.selector,
                x=event_req.x,
                y=event_req.y,
                location_x=event_req.x,
                location_y=event_req.y,
                event_kind=event_req.event_type,
                created_at=created_at,
                timestamp=created_at,
                payload=(
                    None
                    if not payload
                    else __import__("json").dumps(payload, ensure_ascii=False)
                ),
            )
            session.add(row)
            session.commit()
        except Exception as e:
            session.rollback()
            raise HTTPException(status_code=400, detail=str(e))

    return {"status": "ok"}
