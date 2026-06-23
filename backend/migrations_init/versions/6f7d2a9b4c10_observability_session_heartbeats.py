"""observability session heartbeats

Revision ID: 6f7d2a9b4c10
Revises: 4a1f0e2d8c3b
Create Date: 2026-06-18
"""

from __future__ import annotations

from alembic import op


revision = "6f7d2a9b4c10"
down_revision = "4a1f0e2d8c3b"
branch_labels = None
depends_on = None

SCHEMA = "observability"


def upgrade() -> None:
    op.execute(
        f"ALTER TABLE {SCHEMA}.sessions ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMPTZ;"
    )
    op.execute(
        f"UPDATE {SCHEMA}.sessions SET last_seen_at = COALESCE(last_seen_at, ended_at, started_at);"
    )
    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_sessions_project_last_seen ON {SCHEMA}.sessions (project_id, last_seen_at);"
    )


def downgrade() -> None:
    op.execute(
        f"DROP INDEX IF EXISTS {SCHEMA}.ix_obs_sessions_project_last_seen;"
    )
    op.execute(
        f"ALTER TABLE {SCHEMA}.sessions DROP COLUMN IF EXISTS last_seen_at;"
    )
