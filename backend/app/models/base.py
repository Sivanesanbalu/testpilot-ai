from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import MetaData

# Naming conventions help Alembic with constraint/index names.
NAMING_CONVENTIONS = {
    # Keep naming convention templates free of %(schema)s so that model/table
    # construction never fails with KeyError: 'schema'.
    "ix": "ix_%(table_name)s_%(column_0_name)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}



# Provide fallback schema name so naming convention doesn't crash when schema
# is not present.
# This keeps Alembic/SQLAlchemy stable across different metadata operations.
metadata = MetaData(
    naming_convention=NAMING_CONVENTIONS,
    # Safe default: prevents KeyError('schema') when naming templates
    # reference %(schema)s.
    schema=None,
)



class Base(DeclarativeBase):
    metadata = metadata

