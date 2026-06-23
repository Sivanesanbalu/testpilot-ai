from __future__ import annotations

import hashlib
import secrets
from datetime import datetime, timezone
from typing import Optional, Tuple

from sqlalchemy import select, update

from app.db.database import get_sessionmaker
from app.models.api_key_models import ApiKeyStatus, ApiKeys


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def generate_api_key(prefix: str = "rum_", length: int = 32) -> str:
    # Produces a plaintext key; plaintext is returned only once to admin.
    # Never store plaintext in DB.
    token = secrets.token_urlsafe(length)
    token = token.replace("-", "").replace("_", "")
    return f"{prefix}{token[:length]}"


def hash_api_key(plaintext_key: str) -> str:
    # Use SHA-256 hex digest. (128 chars for optional HMAC upgrade; sha256 is 64 hex).
    digest = hashlib.sha256(plaintext_key.encode("utf-8")).hexdigest()
    return digest


def create_api_key(
    *,
    project_id: str,
    key_name: str,
    created_by: Optional[str] = None,
    environment: Optional[str] = None,
) -> Tuple[str, int]:
    """Create an API key for a project.

    Returns (plaintext_key, api_key_id).
    """

    plaintext = generate_api_key()
    key_hash = hash_api_key(plaintext)

    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        now = _utcnow()
        row = ApiKeys(
            project_id=project_id,
            key_name=key_name,
            key_hash=key_hash,
            status=ApiKeyStatus.active,
            created_by=created_by,
            revoked_by=None,
            created_at=now,
            updated_at=now,
            environment=environment,
        )
        session.add(row)
        session.commit()
        session.refresh(row)

        return plaintext, row.id


def rotate_api_key(
    *,
    project_id: str,
    key_id: int,
    rotated_by: Optional[str] = None,
) -> str:
    """Rotate key by revoking existing key and creating a new plaintext key.

    Returns new plaintext key.
    """

    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        row = session.execute(
            select(ApiKeys).where(ApiKeys.id == key_id, ApiKeys.project_id == project_id)
        ).scalar_one_or_none()
        if row is None:
            raise ValueError("API key not found")
        if row.status != ApiKeyStatus.active:
            raise ValueError("Only active keys can be rotated")

        # Revoke old
        row.status = ApiKeyStatus.rotated
        row.revoked_by = rotated_by
        row.updated_at = _utcnow()
        session.add(row)

        # Create new key with same key_name
        new_plaintext = generate_api_key()
        new_hash = hash_api_key(new_plaintext)

        now = _utcnow()
        new_row = ApiKeys(
            project_id=project_id,
            key_name=row.key_name,
            key_hash=new_hash,
            status=ApiKeyStatus.active,
            created_by=rotated_by,
            revoked_by=None,
            created_at=now,
            updated_at=now,
            environment=row.environment,
        )
        session.add(new_row)
        session.commit()
        return new_plaintext


def revoke_api_key(
    *,
    project_id: str,
    key_id: int,
    revoked_by: Optional[str] = None,
) -> None:
    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        session.execute(
            update(ApiKeys)
            .where(ApiKeys.id == key_id, ApiKeys.project_id == project_id)
            .values(
                status=ApiKeyStatus.revoked,
                revoked_by=revoked_by,
                updated_at=_utcnow(),
            )
        )
        session.commit()


def list_api_keys(*, project_id: str) -> list[dict]:
    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        rows = session.execute(
            select(ApiKeys)
            .where(ApiKeys.project_id == project_id)
            .order_by(ApiKeys.created_at.desc())
        ).scalars().all()

        return [
            {
                "id": r.id,
                "key_name": r.key_name,
                "status": r.status.value,
                "environment": r.environment,
                "created_at": r.created_at.isoformat() if r.created_at else None,
                "updated_at": r.updated_at.isoformat() if r.updated_at else None,
            }
            for r in rows
        ]


def validate_api_key(plaintext_key: str) -> Optional[str]:
    """Return project_id if key is active and matches, else None."""

    key_hash = hash_api_key(plaintext_key)
    SessionLocal = get_sessionmaker()
    with SessionLocal() as session:
        row = session.execute(
            select(ApiKeys.project_id)
            .where(ApiKeys.key_hash == key_hash)
            .where(ApiKeys.status == ApiKeyStatus.active)
        ).first()
        if not row:
            return None
        return row[0]

