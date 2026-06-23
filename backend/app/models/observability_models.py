from __future__ import annotations

import enum
from datetime import datetime
from typing import Optional

from sqlalchemy import (
    BigInteger,
    Boolean,
    DateTime,
    Enum,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from .base import Base

OBS_SCHEMA = "observability"


class AlertSeverity(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


class SessionStatus(str, enum.Enum):
    active = "active"
    ended = "ended"


class Sessions(Base):
    __tablename__ = "sessions"
    
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)

    session_id: Mapped[str] = mapped_column(String(128), nullable=False)
    user_id: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)

    user_type: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)  # new/returning/etc.
    status: Mapped[SessionStatus] = mapped_column(
        Enum(SessionStatus),
        default=SessionStatus.active,
        nullable=False,
    )

    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    ended_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    last_seen_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    duration_ms: Mapped[Optional[int]] = mapped_column(BigInteger, nullable=True)

    browser: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    device: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    os: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    country: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    region: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    city: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)

    __table_args__ = (
        UniqueConstraint("project_id", "session_id", name="uq_obs_sessions_project_session"),
        Index("ix_obs_sessions_project_started_at", "project_id", "started_at"),
        Index("ix_obs_sessions_project_ended_at", "project_id", "ended_at"),
        Index("ix_obs_sessions_project_user", "project_id", "user_id"),
        {"schema": OBS_SCHEMA},
    )


class PageViews(Base):
    __tablename__ = "page_views"
    __table_args__ = (
        Index("ix_obs_pageviews_project_time", "project_id", "timestamp"),
        Index("ix_obs_pageviews_project_session", "project_id", "session_id"),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)

    session_id: Mapped[str] = mapped_column(String(128), nullable=False)
    user_id: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)

    url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    path: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    referrer: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    duration_ms: Mapped[Optional[int]] = mapped_column(BigInteger, nullable=True)
    status: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)  # success/failure


class UserEvents(Base):
    __tablename__ = "user_events"
    __table_args__ = (
        Index("ix_obs_userevents_project_time", "project_id", "timestamp"),
        Index("ix_obs_userevents_project_session", "project_id", "session_id"),
        Index("ix_obs_userevents_project_type", "project_id", "event_type"),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)

    session_id: Mapped[str] = mapped_column(String(128), nullable=False)
    user_id: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)

    event_type: Mapped[str] = mapped_column(String(64), nullable=False)  # click/navigation/scroll
    name: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)

    # Heatmap-friendly payload
    selector: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    location_x: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    location_y: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)

    payload: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)


class Errors(Base):
    __tablename__ = "errors"
    __table_args__ = (
        Index("ix_obs_errors_project_time", "project_id", "timestamp"),
        Index("ix_obs_errors_project_session", "project_id", "session_id"),
        Index("ix_obs_errors_project_type", "project_id", "error_type"),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)

    session_id: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    user_id: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)

    error_type: Mapped[str] = mapped_column(String(64), nullable=False)  # js/promise/network/api/console
    message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    stacktrace: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    api_endpoint: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    release_version: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)

    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    is_fatal: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


class ApiMetrics(Base):
    __tablename__ = "api_metrics"
    __table_args__ = (
        Index("ix_obs_apimetrics_project_time", "project_id", "timestamp"),
        Index("ix_obs_apimetrics_project_endpoint", "project_id", "endpoint"),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)

    session_id: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    user_id: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)

    endpoint: Mapped[str] = mapped_column(Text, nullable=False)
    method: Mapped[Optional[str]] = mapped_column(String(16), nullable=True)
    status_code: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)

    request_duration_ms: Mapped[Optional[int]] = mapped_column(BigInteger, nullable=True)
    bytes_in: Mapped[Optional[int]] = mapped_column(BigInteger, nullable=True)
    bytes_out: Mapped[Optional[int]] = mapped_column(BigInteger, nullable=True)

    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)


class WebVitals(Base):
    __tablename__ = "web_vitals"
    __table_args__ = (
        Index("ix_obs_webvitals_project_time", "project_id", "timestamp"),
        Index("ix_obs_webvitals_project_session", "project_id", "session_id"),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)

    session_id: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    user_id: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)

    lcp_ms: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    cls_score: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    inp_ms: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    fcp_ms: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    ttfb_ms: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)


class AlertsStatus(str, enum.Enum):
    open = "open"
    acknowledged = "acknowledged"
    resolved = "resolved"


class AlertRule(Base):
    __tablename__ = "alert_rules"
    __table_args__ = (
        Index("ix_obs_alert_rules_project_enabled", "project_id", "is_enabled"),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)

    name: Mapped[str] = mapped_column(String(128), nullable=False)
    metric: Mapped[str] = mapped_column(String(64), nullable=False)
    operator: Mapped[str] = mapped_column(String(8), nullable=False)
    threshold: Mapped[float] = mapped_column(Float, nullable=False)
    severity: Mapped[AlertSeverity] = mapped_column(Enum(AlertSeverity), nullable=False)

    is_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    cooldown_minutes: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)


class Alerts(Base):
    __tablename__ = "alerts"
    __table_args__ = (
        Index("ix_obs_alerts_project_status", "project_id", "status"),
        Index("ix_obs_alerts_project_rule_created_at", "project_id", "rule_id", "created_at"),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)

    rule_id: Mapped[int] = mapped_column(Integer, nullable=False)
    severity: Mapped[AlertSeverity] = mapped_column(Enum(AlertSeverity), nullable=False)
    status: Mapped[AlertsStatus] = mapped_column(Enum(AlertsStatus), nullable=False)

    message: Mapped[str] = mapped_column(String(256), nullable=False)
    triggered_value: Mapped[str] = mapped_column(Text, nullable=False)
    resolved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)


class IncidentsStatus(str, enum.Enum):
    open = "open"
    acknowledged = "acknowledged"


class Incidents(Base):
    __tablename__ = "incidents"
    __table_args__ = (
        Index("ix_obs_incidents_project_time", "project_id", "created_at"),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)

    alert_id: Mapped[int] = mapped_column(Integer, nullable=False)
    severity: Mapped[AlertSeverity] = mapped_column(Enum(AlertSeverity), nullable=False)
    status: Mapped[IncidentsStatus] = mapped_column(Enum(IncidentsStatus), nullable=False)

    title: Mapped[str] = mapped_column(String(256), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    resolved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)


class Releases(Base):
    __tablename__ = "releases"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)

    version: Mapped[str] = mapped_column(String(64), nullable=False)
    release_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    released_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    __table_args__ = (
        UniqueConstraint("project_id", "version", name="uq_obs_releases_project_version"),
        Index("ix_obs_releases_project_time", "project_id", "released_at"),
        {"schema": OBS_SCHEMA},
    )


class HeatmapEvents(Base):
    __tablename__ = "heatmap_events"
    __table_args__ = (
        Index("ix_obs_heatmap_project_time", "project_id", "timestamp"),
        Index("ix_obs_heatmap_project_selector", "project_id", "selector"),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)

    session_id: Mapped[str] = mapped_column(String(128), nullable=False)
    user_id: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)

    page: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    selector: Mapped[str] = mapped_column(Text, nullable=False)
    x: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    y: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    location_x: Mapped[int] = mapped_column(Integer, nullable=False)
    location_y: Mapped[int] = mapped_column(Integer, nullable=False)

    # rage/dead/click type, etc.
    event_kind: Mapped[str] = mapped_column(String(32), nullable=False)
    created_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    payload: Mapped[Optional[str]] = mapped_column(Text, nullable=True)


class FunnelEvents(Base):
    __tablename__ = "funnel_events"
    __table_args__ = (
        Index("ix_obs_funnel_project_time", "project_id", "timestamp"),
        Index("ix_obs_funnel_project_step", "project_id", "step_name"),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)

    session_id: Mapped[str] = mapped_column(String(128), nullable=False)
    user_id: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)

    step_name: Mapped[str] = mapped_column(String(128), nullable=False)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    payload: Mapped[Optional[str]] = mapped_column(Text, nullable=True)


class ReplaySessions(Base):
    __tablename__ = "replay_sessions"
    __table_args__ = (
        Index("ix_obs_replay_project_time", "project_id", "created_at"),
        Index("ix_obs_replay_project_session", "project_id", "session_id"),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)

    session_id: Mapped[str] = mapped_column(String(128), nullable=False)
    user_id: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    # Metadata only; raw replay stream can be stored elsewhere.
    clicks_count: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    scrolls_count: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    mouse_moves_count: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    navigations_count: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)

    # JSON string for replay summary/timeline.
    metadata_json: Mapped[Optional[str]] = mapped_column("metadata", Text, nullable=True)


class ReplayEvents(Base):
    __tablename__ = "replay_events"
    __table_args__ = (
        Index("ix_obs_replay_events_project_session", "project_id", "session_id"),
        Index("ix_obs_replay_events_project_seq", "project_id", "sequence_number"),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)

    project_id: Mapped[str] = mapped_column(String(128), nullable=False)
    session_id: Mapped[str] = mapped_column(String(128), nullable=False)

    sequence_number: Mapped[int] = mapped_column(Integer, nullable=False)
    event_type: Mapped[str] = mapped_column(String(64), nullable=False)

    # Compressed/encrypted rrweb payload (base64 text)
    event_data: Mapped[str] = mapped_column(Text, nullable=False)


class Traces(Base):
    __tablename__ = "traces"
    __table_args__ = (
        UniqueConstraint("project_id", "trace_id", name="uq_obs_traces_project_trace"),
        Index("ix_obs_traces_project_started", "project_id", "started_at"),
        Index("ix_obs_traces_project_status", "project_id", "status"),
        Index("ix_obs_traces_project_duration", "project_id", "duration_ms"),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)

    trace_id: Mapped[str] = mapped_column(String(64), nullable=False)
    root_span_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="ok")

    duration_ms: Mapped[Optional[int]] = mapped_column(BigInteger, nullable=True)
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    ended_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    service_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    span_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    error_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    release_version: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)


class Spans(Base):
    __tablename__ = "spans"
    __table_args__ = (
        UniqueConstraint("project_id", "trace_id", "span_id", name="uq_obs_spans_project_trace_span"),
        Index("ix_obs_spans_project_trace", "project_id", "trace_id"),
        Index("ix_obs_spans_project_service", "project_id", "service_name"),
        Index("ix_obs_spans_project_status", "project_id", "status"),
        Index("ix_obs_spans_project_duration", "project_id", "duration_ms"),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)

    trace_id: Mapped[str] = mapped_column(String(64), nullable=False)
    span_id: Mapped[str] = mapped_column(String(64), nullable=False)
    parent_span_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)

    service_name: Mapped[str] = mapped_column(String(128), nullable=False)
    operation_name: Mapped[str] = mapped_column(String(255), nullable=False)
    span_kind: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="ok")

    duration_ms: Mapped[Optional[int]] = mapped_column(BigInteger, nullable=True)
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    ended_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    http_method: Mapped[Optional[str]] = mapped_column(String(16), nullable=True)
    http_status_code: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    db_system: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    db_statement: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    external_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    release_version: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    attributes_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)


class SlowQueries(Base):
    __tablename__ = "slow_queries"
    __table_args__ = (
        UniqueConstraint("project_id", "query_hash", name="uq_obs_slow_queries_project_hash"),
        Index("ix_obs_slow_queries_project_avg", "project_id", "avg_duration_ms"),
        Index("ix_obs_slow_queries_project_max", "project_id", "max_duration_ms"),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)

    query_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    db_system: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    statement: Mapped[str] = mapped_column(Text, nullable=False)

    frequency: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    avg_duration_ms: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    max_duration_ms: Mapped[Optional[int]] = mapped_column(BigInteger, nullable=True)
    last_seen_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)


class SyntheticRuns(Base):
    __tablename__ = "synthetic_runs"
    __table_args__ = (
        Index("ix_obs_synthetic_runs_project_time", "project_id", "started_at"),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[str] = mapped_column(String(128), nullable=False)
    url: Mapped[str] = mapped_column(Text, nullable=False)
    browser: Mapped[str] = mapped_column(String(32), nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False)
    duration_ms: Mapped[Optional[int]] = mapped_column(BigInteger)
    
    screenshot_path: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    
    video_path: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))

    # AI Success Analysis Telemetry Fields Consolidated Safely Here
    ai_summary: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    health_score: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True,
    )

    performance_rating: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
    )

    ai_recommendation: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    
    
class SyntheticFailures(Base):
    __tablename__ = "synthetic_failures"
    __table_args__ = (
        Index(
            "ix_obs_synthetic_failures_run",
            "run_id",
        ),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
    )

    run_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey(
            "observability.synthetic_runs.id"
        ),
        nullable=False,
    )

    error_message: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    screenshot_path: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    root_cause: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )

    

    severity: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True,
    )

    recommendation: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    # Added: AI Telemetry Analysis Fields
    ai_summary: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    impact: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    confidence: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )
    
    
class SyntheticExecutionLogs(Base):
    __tablename__ = "synthetic_execution_logs"
    __table_args__ = (
        Index(
            "ix_obs_synthetic_execution_logs_run",
            "run_id",
        ),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
    )

    run_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("observability.synthetic_runs.id"),
        nullable=False,
    )

    log_level: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    message: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )
    
    
class SyntheticStepScreenshots(Base):
    __tablename__ = "synthetic_step_screenshots"
    __table_args__ = (
        Index(
            "ix_obs_synthetic_step_screenshots_run",
            "run_id",
        ),
        {"schema": OBS_SCHEMA},
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
    )

    run_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey(
            "observability.synthetic_runs.id"
        ),
        nullable=False,
    )

    step_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    screenshot_path: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )