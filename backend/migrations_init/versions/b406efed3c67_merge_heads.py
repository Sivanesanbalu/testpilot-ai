"""merge heads

Revision ID: b406efed3c67
Revises: 8d4b1c9e2f03, 9b2e4c7a1d5f
Create Date: 2026-06-18 17:15:06.782148

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b406efed3c67'
down_revision: Union[str, Sequence[str], None] = ('8d4b1c9e2f03', '9b2e4c7a1d5f')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
