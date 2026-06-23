from __future__ import annotations

from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException, status
from pydantic import BaseModel

from app.services.api_key_service import (
    create_api_key,
    list_api_keys,
    revoke_api_key,
    rotate_api_key,
    validate_api_key,
)

from app.routes.authorization_dependencies import (
    require_api_keys_create,
    require_api_keys_revoke,
    require_api_keys_rotate,
    require_api_keys_view,
)

router = APIRouter(prefix="/api/v1")




class CreateApiKeyRequest(BaseModel):
    project_id: str
    key_name: str
    environment: Optional[str] = None


class RotateApiKeyRequest(BaseModel):
    project_id: str
    key_id: int


class RevokeApiKeyRequest(BaseModel):
    project_id: str
    key_id: int


class ListApiKeysQuery(BaseModel):
    project_id: str


@router.post("/api-keys")
def create_api_key_route(
    req: CreateApiKeyRequest,
    user_id: str = Depends(require_api_keys_create),
    
):
    try:
        plaintext, api_key_id = create_api_key(
            project_id=req.project_id,
            key_name=req.key_name,
            created_by=user_id,
            environment=req.environment,
        )
        return {
            "api_key_id": api_key_id,
            "api_key": plaintext,  # plaintext returned once
            "project_id": req.project_id,
            "environment": req.environment,
            "key_name": req.key_name,
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/api-keys/rotate")
def rotate_api_key_route(
    req: RotateApiKeyRequest,
    user_id: str = Depends(require_api_keys_rotate),
):
    try:
        plaintext = rotate_api_key(
            project_id=req.project_id,
            key_id=req.key_id,
            rotated_by=user_id,
        )
        return {
            "api_key": plaintext,
            "project_id": req.project_id,
            "key_id": req.key_id,
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/api-keys/revoke")
def revoke_api_key_route(
    req: RevokeApiKeyRequest,
    user_id: str = Depends(require_api_keys_revoke),
):
    try:
        revoke_api_key(
            project_id=req.project_id,
            key_id=req.key_id,
            revoked_by=user_id,
        )
        return {"status": "revoked", "project_id": req.project_id, "key_id": req.key_id}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/api-keys")
def list_api_keys_route(
    project_id: str,
    user_id: str = Depends(require_api_keys_view),
):
    # RBAC is Phase 7; for now we treat any authenticated admin user as allowed.
    # Later we will gate with permission checks.
    try:
        keys = list_api_keys(project_id=project_id)
        return {"project_id": project_id, "api_keys": keys}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# -------------------
# API-key auth helper (for ingestion endpoints in Phase 2)
# -------------------

def require_rum_project_id(x_rum_api_key: str = Header(alias="X-RUM-API-KEY")) -> str:
    project_id = validate_api_key(x_rum_api_key)
    if not project_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or revoked RUM API key")
    return project_id

