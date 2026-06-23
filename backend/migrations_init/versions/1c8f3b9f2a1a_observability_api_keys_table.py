"""observability.api_keys

Revision ID: 1c8f3b9f2a1a
Revises: 0adad50cc84b
Create Date: 2026-06-17

"""

from __future__ import annotations

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = "1c8f3b9f2a1a"
down_revision = "0adad50cc84b"
branch_labels = None
depends_on = None


SCHEMA = "observability"


def upgrade() -> None:
    op.execute(f"CREATE SCHEMA IF NOT EXISTS {SCHEMA}")

    # Note: This repo's SQLAlchemy naming convention expects no 'schema' key.
    # So avoid passing schema=... inside naming-sensitive constructs.

    # Create enum type (create in correct schema). If current user lacks privileges
    # on public, ensure we don't create enum in public.
    api_key_status = sa.Enum("active", "revoked", "rotated", name="api_key_status", schema=SCHEMA)
    api_key_status.create(op.get_bind(), checkfirst=True)


    # Avoid op.create_table with UniqueConstraint naming conventions (repo naming
    # convention expects a non-existent 'schema' variable during constraint naming).
    op.execute(
        f"""
        CREATE TABLE observability.api_keys (
            id SERIAL PRIMARY KEY,
            project_id VARCHAR(128) NOT NULL,
            key_name VARCHAR(128) NOT NULL,
            key_hash VARCHAR(128) NOT NULL,
            status {SCHEMA}.api_key_status NOT NULL DEFAULT 'active',
            created_by VARCHAR(128),
            revoked_by VARCHAR(128),
            created_at TIMESTAMPTZ NOT NULL,
            updated_at TIMESTAMPTZ NOT NULL,
            environment VARCHAR(32),
            last_used_at TIMESTAMPTZ,
            CONSTRAINT uq_obs_api_keys_project_key_name UNIQUE (project_id, key_name)
        );
        """
    )


    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_api_keys_project_active ON {SCHEMA}.api_keys (project_id, status);"
    )
    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_api_keys_key_hash ON {SCHEMA}.api_keys (key_hash);"
    )





def downgrade() -> None:
    op.drop_index("ix_obs_api_keys_key_hash", table_name="api_keys", schema=SCHEMA)
    op.drop_index("ix_obs_api_keys_project_active", table_name="api_keys", schema=SCHEMA)
    op.drop_table("api_keys", schema=SCHEMA)

    api_key_status = sa.Enum("active", "revoked", "rotated", name="api_key_status", schema=SCHEMA)
    api_key_status.drop(op.get_bind(), checkfirst=True)

