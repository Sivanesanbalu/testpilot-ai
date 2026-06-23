from __future__ import annotations

from typing import Optional

from fastapi import HTTPException, status
from firebase_admin import auth as firebase_auth


def _extract_bearer_token(authorization: str) -> str:
    parts = authorization.split(" ", 1)
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Authorization header. Expected Bearer token.",
        )
    return parts[1]


def verify_firebase_jwt(authorization: str) -> str:
    """Verify Firebase JWT and return uid.

    This endpoint is used only for admin endpoints in Phase 1.
    """

    token = _extract_bearer_token(authorization)
    try:
        decoded = firebase_auth.verify_id_token(token)
        uid = decoded.get("uid")
        if not uid:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid Firebase token (missing uid).",
            )
        return uid
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Firebase token verification failed: {str(e)}",
        )

