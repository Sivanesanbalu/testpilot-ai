"""add synthetic failures

Revision ID: cc4e8f7f0c8f
Revises: 40de3e489e92
Create Date: 2026-06-18 18:52:38.833623

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'cc4e8f7f0c8f'
down_revision: Union[str, Sequence[str], None] = '40de3e489e92'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade():
    op.create_table(
        "synthetic_failures",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("run_id", sa.Integer(), nullable=False),
        sa.Column("error_message", sa.Text(), nullable=False),
        sa.Column("screenshot_path", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),

        sa.ForeignKeyConstraint(
            ["run_id"],
            ["observability.synthetic_runs.id"],
        ),

        schema="observability",
    )

    op.create_index(
        "ix_obs_synthetic_failures_run",
        "synthetic_failures",
        ["run_id"],
        schema="observability",
    )
    
def downgrade():
    op.drop_index(
        "ix_obs_synthetic_failures_run",
        table_name="synthetic_failures",
        schema="observability",
    )

    op.drop_table(
        "synthetic_failures",
        schema="observability",
    )