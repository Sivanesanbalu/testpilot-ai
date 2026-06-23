"""observability heatmap events

Revision ID: 3b3f5a1d9c2a
Revises: 2e5b9c3f7d21
Create Date: 2026-06-17

"""

from __future__ import annotations

from alembic import op
import sqlalchemy as sa

revision = "3b3f5a1d9c2a"
down_revision = "2e5b9c3f7d21"
branch_labels = None
depends_on = None

SCHEMA = "observability"


def upgrade() -> None:
    op.execute(f"CREATE SCHEMA IF NOT EXISTS {SCHEMA}")

    op.execute(
        f"""
        CREATE TABLE IF NOT EXISTS {SCHEMA}.heatmap_events (
            id SERIAL PRIMARY KEY,
            project_id VARCHAR(128) NOT NULL,
            session_id VARCHAR(128) NOT NULL,
            user_id VARCHAR(128),
            selector TEXT NOT NULL,
            location_x INTEGER NOT NULL,
            location_y INTEGER NOT NULL,
            event_kind VARCHAR(32) NOT NULL,
            timestamp TIMESTAMPTZ NOT NULL,
            payload TEXT
        );
        """
    )

    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_heatmap_project_time ON {SCHEMA}.heatmap_events (project_id, timestamp);"
    )
    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_heatmap_project_selector ON {SCHEMA}.heatmap_events (project_id, selector);"
    )


def downgrade() -> None:
    op.execute(f"DROP TABLE IF EXISTS {SCHEMA}.heatmap_events;")

