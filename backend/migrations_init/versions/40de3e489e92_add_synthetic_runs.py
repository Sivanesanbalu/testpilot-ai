"""add synthetic runs

Revision ID: 40de3e489e92
Revises: b406efed3c67
Create Date: 2026-06-18 18:06:47.431923

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = "40de3e489e92"
down_revision: Union[str, Sequence[str], None] = "b406efed3c67"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "synthetic_runs",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("project_id", sa.String(length=128), nullable=False),
        sa.Column("url", sa.Text(), nullable=False),
        sa.Column("browser", sa.String(length=32), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("duration_ms", sa.BigInteger(), nullable=True),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        schema="observability",
    )

    op.create_index(
        "ix_obs_synthetic_runs_project_time",
        "synthetic_runs",
        ["project_id", "started_at"],
        unique=False,
        schema="observability",
    )


def downgrade() -> None:
    op.drop_index(
        "ix_obs_synthetic_runs_project_time",
        table_name="synthetic_runs",
        schema="observability",
    )

    op.drop_table(
        "synthetic_runs",
        schema="observability",
    )