from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Header

from app.routes.rum_project_isolation import get_project_id_from_rum_api_key

router = APIRouter(prefix="/api/v1")


@router.get("/rum-api-key/validate")
def validate_key(
    project_id: str = Depends(get_project_id_from_rum_api_key),
):
    return {"project_id": project_id, "status": "valid"}

