"""
Observability ingestion bootstrap utilities.

Used to force-import SQLAlchemy models so Alembic
can discover all tables from Base.metadata during
autogenerate.
"""

# API Key Management
from app.models.api_key_models import ApiKeys  # noqa: F401

# Observability Models
from app.models.observability_models import (  # noqa: F401
    Sessions,
    PageViews,
    UserEvents,
    Errors,
    ApiMetrics,
    WebVitals,
    Alerts,
    Incidents,
    Releases,
    HeatmapEvents,
    FunnelEvents,
    ReplaySessions,
    ReplayEvents,
    Traces,
    Spans,
    SlowQueries,
    SyntheticRuns,
)