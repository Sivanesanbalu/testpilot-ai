from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import Any, Optional

from fastapi import Depends, Header, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.database import get_sessionmaker
from app.lib.firebase_auth import verify_firebase_jwt
from app.models.rbac_models import AuditLog, Permission, ProjectMember, Role, RolePermission


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def get_current_user_id(authorization: Optional[str] = Header(default=None)) -> str:
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Authorization header",
        )
    return verify_firebase_jwt(authorization)


def _require_project_member(
    *,
    session: Session,
    project_id: str,
    user_id: str,
) -> ProjectMember:
    member = (
        session.query(ProjectMember)
        .filter(
            ProjectMember.project_id == project_id,
            ProjectMember.user_id == user_id,
        )
        .one_or_none()
    )
    if not member:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not a member of the requested project",
        )
    return member


def has_permission(*, project_id: str, user_id: str, permission_key: str) -> bool:
    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        member = _require_project_member(session=session, project_id=project_id, user_id=user_id)

        # Find permission id
        perm = (
            session.query(Permission)
            .filter(Permission.permission_key == permission_key)
            .one_or_none()
        )
        if not perm:
            return False

        rp = (
            session.query(RolePermission)
            .filter(
                RolePermission.role_id == member.role_id,
                RolePermission.permission_id == perm.id,
            )
            .one_or_none()
        )
        return rp is not None


def require_permission_factory(permission_key: str):
    """Dependency factory.

    Expects a `project_id` parameter in the route signature.
    """

    def _dep(
        project_id: str,
        user_id: str = Depends(get_current_user_id),
    ) -> str:
        if not has_permission(project_id=project_id, user_id=user_id, permission_key=permission_key):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Missing permission: {permission_key}",
            )
        return user_id

    return _dep


def add_audit_log(
    *,
    project_id: str,
    user_id: str,
    action_key: str,
    metadata: Optional[dict[str, Any]] = None,
) -> None:
    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        row = AuditLog(
            project_id=project_id,
            user_id=user_id,
            action_key=action_key,
            metadata_json=(json.dumps(metadata, ensure_ascii=False) if metadata else None),
            created_at=_utcnow(),
        )
        session.add(row)
        session.commit()

