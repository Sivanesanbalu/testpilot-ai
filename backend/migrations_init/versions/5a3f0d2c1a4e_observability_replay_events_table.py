"""observability replay events tables

Revision ID: 5a3f0d2c1a4e
Revises: 4c3a2d0e9b7a
Create Date: 2026-06-17

"""

from __future__ import annotations

from alembic import op


# revision identifiers, used by Alembic.
revision = "5a3f0d2c1a4e"
down_revision = "4c3a2d0e9b7a"
branch_labels = None
depends_on = None

SCHEMA = "observability"


def upgrade() -> None:
    op.execute(f"CREATE SCHEMA IF NOT EXISTS {SCHEMA}")

    # replay_events
    op.execute(
        f"""
        CREATE TABLE IF NOT EXISTS {SCHEMA}.replay_events (
            id SERIAL PRIMARY KEY,
            project_id VARCHAR(128) NOT NULL,
            session_id VARCHAR(128) NOT NULL,
            sequence_number INTEGER NOT NULL,
            event_type VARCHAR(64) NOT NULL,
            event_data TEXT NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            CONSTRAINT uq_obs_replay_events_project_session_seq UNIQUE (project_id, session_id, sequence_number)
        );
        """
    )

    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_replay_events_project_session ON {SCHEMA}.replay_events (project_id, session_id);"
    )
    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_replay_events_project_seq ON {SCHEMA}.replay_events (project_id, sequence_number);"
    )


def downgrade() -> None:
    op.execute(f"DROP TABLE IF EXISTS {SCHEMA}.replay_events;")

