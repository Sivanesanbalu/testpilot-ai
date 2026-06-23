from __future__ import annotations

import enum
from datetime import datetime
from typing import Optional

from sqlalchemy import (
    Boolean,
    DateTime,
    Enum,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from .base import Base

OBS_SCHEMA = "observability"


class ApiKeyStatus(str, enum.Enum):
    active = "active"
    revoked = "revoked"
    rotated = "rotated"


class ApiKeys(Base):
    __tablename__ = "api_keys"
    __table_args__ = (
        UniqueConstraint("project_id", "key_name", name="uq_obs_api_keys_project_key_name"),
        Index("ix_obs_api_keys_project_active", "project_id", "status"),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)

    # Human-friendly label to help admins manage keys.
    key_name: Mapped[str] = mapped_column(String(128), nullable=False)

    # Store only the hash. Never store plaintext API keys.
    key_hash: Mapped[str] = mapped_column(String(128), nullable=False, index=True)

    status: Mapped[ApiKeyStatus] = mapped_column(
        Enum(ApiKeyStatus),
        nullable=False,
        default=ApiKeyStatus.active,
    )

    # Optional metadata for rotation/audit.
    created_by: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    revoked_by: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    # Optional: allow key to be scoped by ingestion environment (future extension).
    environment: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)

    # Optional: last seen timestamp (future extension)
    last_used_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

