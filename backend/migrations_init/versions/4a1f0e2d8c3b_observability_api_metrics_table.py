"""observability api metrics table

Revision ID: 4a1f0e2d8c3b
Revises: 2e5b9c3f7d21
Create Date: 2026-06-18
"""

from alembic import op


revision = "4a1f0e2d8c3b"
down_revision = "2e5b9c3f7d21"
branch_labels = None
depends_on = None

SCHEMA = "observability"


def upgrade() -> None:
    op.execute(f"CREATE SCHEMA IF NOT EXISTS {SCHEMA};")
    op.execute(
        f"""
        CREATE TABLE IF NOT EXISTS {SCHEMA}.api_metrics (
            id SERIAL PRIMARY KEY,
            project_id VARCHAR(128) NOT NULL,
            session_id VARCHAR(128),
            user_id VARCHAR(128),
            endpoint TEXT NOT NULL,
            method VARCHAR(16),
            status_code INTEGER,
            request_duration_ms BIGINT,
            bytes_in BIGINT,
            bytes_out BIGINT,
            timestamp TIMESTAMPTZ NOT NULL
        );
        """
    )
    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_apimetrics_project_time ON {SCHEMA}.api_metrics (project_id, timestamp);"
    )
    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_apimetrics_project_endpoint ON {SCHEMA}.api_metrics (project_id, endpoint);"
    )


def downgrade() -> None:
    op.execute(f"DROP TABLE IF EXISTS {SCHEMA}.api_metrics;")
