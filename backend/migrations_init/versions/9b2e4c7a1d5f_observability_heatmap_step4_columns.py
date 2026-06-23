"""observability heatmap step4 columns

Revision ID: 9b2e4c7a1d5f
Revises: 6f7d2a9b4c10
Create Date: 2026-06-18
"""

from __future__ import annotations

from alembic import op


revision = "9b2e4c7a1d5f"
down_revision = "6f7d2a9b4c10"
branch_labels = None
depends_on = None

SCHEMA = "observability"


def upgrade() -> None:
    op.execute(f"ALTER TABLE {SCHEMA}.heatmap_events ADD COLUMN IF NOT EXISTS page TEXT;")
    op.execute(f"ALTER TABLE {SCHEMA}.heatmap_events ADD COLUMN IF NOT EXISTS x INTEGER;")
    op.execute(f"ALTER TABLE {SCHEMA}.heatmap_events ADD COLUMN IF NOT EXISTS y INTEGER;")
    op.execute(f"ALTER TABLE {SCHEMA}.heatmap_events ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ;")
    op.execute(f"UPDATE {SCHEMA}.heatmap_events SET x = COALESCE(x, location_x);")
    op.execute(f"UPDATE {SCHEMA}.heatmap_events SET y = COALESCE(y, location_y);")
    op.execute(f"UPDATE {SCHEMA}.heatmap_events SET created_at = COALESCE(created_at, timestamp);")
    op.execute(
        f"CREATE INDEX IF NOT EXISTS ix_obs_heatmap_project_page_created ON {SCHEMA}.heatmap_events (project_id, page, created_at);"
    )


def downgrade() -> None:
    op.execute(f"DROP INDEX IF EXISTS {SCHEMA}.ix_obs_heatmap_project_page_created;")
    op.execute(f"ALTER TABLE {SCHEMA}.heatmap_events DROP COLUMN IF EXISTS created_at;")
    op.execute(f"ALTER TABLE {SCHEMA}.heatmap_events DROP COLUMN IF EXISTS y;")
    op.execute(f"ALTER TABLE {SCHEMA}.heatmap_events DROP COLUMN IF EXISTS x;")
    op.execute(f"ALTER TABLE {SCHEMA}.heatmap_events DROP COLUMN IF EXISTS page;")
