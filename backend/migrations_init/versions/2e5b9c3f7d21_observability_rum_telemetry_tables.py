"""observability rum telemetry tables

Revision ID: 2e5b9c3f7d21
Revises: 1c8f3b9f2a1a
Create Date: 2026-06-17

"""

from __future__ import annotations

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = "2e5b9c3f7d21"
down_revision = "1c8f3b9f2a1a"
branch_labels = None
depends_on = None

SCHEMA = "observability"


def upgrade() -> None:
    op.execute(f"CREATE SCHEMA IF NOT EXISTS {SCHEMA}")

    # sessions
    op.execute(
        f"""
        CREATE TABLE IF NOT EXISTS {SCHEMA}.sessions (
            id SERIAL PRIMARY KEY,
            project_id VARCHAR(128) NOT NULL,
            session_id VARCHAR(128) NOT NULL,
            user_id VARCHAR(128),
            user_type VARCHAR(32),
            status VARCHAR(32) NOT NULL DEFAULT 'active',
            started_at TIMESTAMPTZ NOT NULL,
            ended_at TIMESTAMPTZ,
            duration_ms BIGINT,
            browser VARCHAR(64),
            device VARCHAR(64),
            os VARCHAR(64),
            country VARCHAR(64),
            region VARCHAR(64),
            city VARCHAR(64),
            CONSTRAINT uq_obs_sessions_project_session UNIQUE (project_id, session_id)
        );
        """
    )

    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_sessions_project_started_at ON {SCHEMA}.sessions (project_id, started_at);"
    )
    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_sessions_project_ended_at ON {SCHEMA}.sessions (project_id, ended_at);"
    )
    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_sessions_project_user ON {SCHEMA}.sessions (project_id, user_id);"
    )

    # page_views
    op.execute(
        f"""
        CREATE TABLE IF NOT EXISTS {SCHEMA}.page_views (
            id SERIAL PRIMARY KEY,
            project_id VARCHAR(128) NOT NULL,
            session_id VARCHAR(128) NOT NULL,
            user_id VARCHAR(128),
            url TEXT,
            path TEXT,
            referrer TEXT,
            timestamp TIMESTAMPTZ NOT NULL,
            duration_ms BIGINT,
            status VARCHAR(32)
        );
        """
    )

    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_pageviews_project_time ON {SCHEMA}.page_views (project_id, timestamp);"
    )
    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_pageviews_project_session ON {SCHEMA}.page_views (project_id, session_id);"
    )

    # user_events
    op.execute(
        f"""
        CREATE TABLE IF NOT EXISTS {SCHEMA}.user_events (
            id SERIAL PRIMARY KEY,
            project_id VARCHAR(128) NOT NULL,
            session_id VARCHAR(128) NOT NULL,
            user_id VARCHAR(128),
            event_type VARCHAR(64) NOT NULL,
            name VARCHAR(128),
            selector TEXT,
            location_x INTEGER,
            location_y INTEGER,
            payload TEXT,
            timestamp TIMESTAMPTZ NOT NULL
        );
        """
    )

    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_userevents_project_time ON {SCHEMA}.user_events (project_id, timestamp);"
    )
    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_userevents_project_session ON {SCHEMA}.user_events (project_id, session_id);"
    )
    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_userevents_project_type ON {SCHEMA}.user_events (project_id, event_type);"
    )

    # errors
    op.execute(
        f"""
        CREATE TABLE IF NOT EXISTS {SCHEMA}.errors (
            id SERIAL PRIMARY KEY,
            project_id VARCHAR(128) NOT NULL,
            session_id VARCHAR(128),
            user_id VARCHAR(128),
            error_type VARCHAR(64) NOT NULL,
            message TEXT,
            stacktrace TEXT,
            api_endpoint TEXT,
            url TEXT,
            release_version VARCHAR(64),
            timestamp TIMESTAMPTZ NOT NULL,
            is_fatal BOOLEAN NOT NULL DEFAULT FALSE
        );
        """
    )

    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_errors_project_time ON {SCHEMA}.errors (project_id, timestamp);"
    )
    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_errors_project_session ON {SCHEMA}.errors (project_id, session_id);"
    )
    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_errors_project_type ON {SCHEMA}.errors (project_id, error_type);"
    )

    # web_vitals
    op.execute(
        f"""
        CREATE TABLE IF NOT EXISTS {SCHEMA}.web_vitals (
            id SERIAL PRIMARY KEY,
            project_id VARCHAR(128) NOT NULL,
            session_id VARCHAR(128),
            user_id VARCHAR(128),
            lcp_ms DOUBLE PRECISION,
            cls_score DOUBLE PRECISION,
            inp_ms DOUBLE PRECISION,
            fcp_ms DOUBLE PRECISION,
            ttfb_ms DOUBLE PRECISION,
            timestamp TIMESTAMPTZ NOT NULL
        );
        """
    )

    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_webvitals_project_time ON {SCHEMA}.web_vitals (project_id, timestamp);"
    )
    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_webvitals_project_session ON {SCHEMA}.web_vitals (project_id, session_id);"
    )


def downgrade() -> None:
    op.execute(f"DROP TABLE IF EXISTS {SCHEMA}.web_vitals;")
    op.execute(f"DROP TABLE IF EXISTS {SCHEMA}.errors;")
    op.execute(f"DROP TABLE IF EXISTS {SCHEMA}.user_events;")
    op.execute(f"DROP TABLE IF EXISTS {SCHEMA}.page_views;")
    op.execute(f"DROP TABLE IF EXISTS {SCHEMA}.sessions;")

