"""observability alert rules engine tables

Revision ID: 4c3a2d0e9b7a
Revises: 3b3f5a1d9c2a
Create Date: 2026-06-17

"""

from __future__ import annotations

from alembic import op
import sqlalchemy as sa

revision = "4c3a2d0e9b7a"
down_revision = "3b3f5a1d9c2a"
branch_labels = None
depends_on = None

SCHEMA = "observability"


def upgrade() -> None:
    op.execute(f"CREATE SCHEMA IF NOT EXISTS {SCHEMA}")

    # Enums (kept as separate DB enums; naming uses SQLAlchemy).
    # If enums already exist, create with checkfirst.

    alert_severity = sa.Enum(
        "low", "medium", "high", "critical", name="alert_severity", schema=SCHEMA
    )
    alert_severity.create(op.get_bind(), checkfirst=True)

    alerts_status = sa.Enum(
        "open", "acknowledged", "resolved", name="alerts_status", schema=SCHEMA
    )
    alerts_status.create(op.get_bind(), checkfirst=True)

    incidents_status = sa.Enum(
        "open", "acknowledged", name="incidents_status", schema=SCHEMA
    )
    incidents_status.create(op.get_bind(), checkfirst=True)

    # alert_rules
    op.execute(
        f"""
        CREATE TABLE IF NOT EXISTS {SCHEMA}.alert_rules (
            id SERIAL PRIMARY KEY,
            project_id VARCHAR(128) NOT NULL,
            name VARCHAR(128) NOT NULL,
            metric VARCHAR(64) NOT NULL,
            operator VARCHAR(8) NOT NULL,
            threshold DOUBLE PRECISION NOT NULL,
            severity {SCHEMA}.alert_severity NOT NULL,
            is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
            cooldown_minutes INTEGER NOT NULL DEFAULT 0,
            created_at TIMESTAMPTZ NOT NULL
        );
        """
    )

    op.execute(
        f"""
        CREATE INDEX IF NOT EXISTS ix_obs_alert_rules_project_enabled
        ON {SCHEMA}.alert_rules (project_id, is_enabled);
        """
    )

    # alerts history
    op.execute(
        f"""
        CREATE TABLE IF NOT EXISTS {SCHEMA}.alerts (
            id SERIAL PRIMARY KEY,
            project_id VARCHAR(128) NOT NULL,
            rule_id INTEGER NOT NULL,
            severity {SCHEMA}.alert_severity NOT NULL,
            status {SCHEMA}.alerts_status NOT NULL,
            message VARCHAR(256) NOT NULL,
            triggered_value TEXT NOT NULL,
            resolved_at TIMESTAMPTZ,
            created_at TIMESTAMPTZ NOT NULL
        );
        """
    )

    op.execute(
        f"""
        CREATE INDEX IF NOT EXISTS ix_obs_alerts_project_status
        ON {SCHEMA}.alerts (project_id, status);
        """
    )

    op.execute(
        f"""
        CREATE INDEX IF NOT EXISTS ix_obs_alerts_project_rule_created_at
        ON {SCHEMA}.alerts (project_id, rule_id, created_at);
        """
    )

    # incidents
    op.execute(
        f"""
        CREATE TABLE IF NOT EXISTS {SCHEMA}.incidents (
            id SERIAL PRIMARY KEY,
            project_id VARCHAR(128) NOT NULL,
            alert_id INTEGER NOT NULL,
            severity {SCHEMA}.alert_severity NOT NULL,
            status {SCHEMA}.incidents_status NOT NULL,
            title VARCHAR(256) NOT NULL,
            description TEXT,
            created_at TIMESTAMPTZ NOT NULL,
            resolved_at TIMESTAMPTZ
        );
        """
    )

    op.execute(
        f"""
        CREATE INDEX IF NOT EXISTS ix_obs_incidents_project_time
        ON {SCHEMA}.incidents (project_id, created_at);
        """
    )


def downgrade() -> None:
    op.execute(f"DROP TABLE IF EXISTS {SCHEMA}.incidents;")
    op.execute(f"DROP TABLE IF EXISTS {SCHEMA}.alerts;")
    op.execute(f"DROP TABLE IF EXISTS {SCHEMA}.alert_rules;")

    # drop enums
    try:
        sa.Enum(
            "low", "medium", "high", "critical", name="alert_severity", schema=SCHEMA
        ).drop(op.get_bind(), checkfirst=True)
    except Exception:
        pass

    try:
        sa.Enum(
            "open", "acknowledged", "resolved", name="alerts_status", schema=SCHEMA
        ).drop(op.get_bind(), checkfirst=True)
    except Exception:
        pass

    try:
        sa.Enum(
            "open", "acknowledged", name="incidents_status", schema=SCHEMA
        ).drop(op.get_bind(), checkfirst=True)
    except Exception:
        pass

