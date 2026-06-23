"""distributed tracing apm

Revision ID: 8d4b1c9e2f03
Revises: 7f2e2d6a0b1a
Create Date: 2026-06-18

"""

from __future__ import annotations

from alembic import op
import sqlalchemy as sa


revision = "8d4b1c9e2f03"
down_revision = "7f2e2d6a0b1a"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "traces",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("project_id", sa.String(length=128), nullable=False),
        sa.Column("trace_id", sa.String(length=64), nullable=False),
        sa.Column("root_span_id", sa.String(length=64), nullable=True),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("duration_ms", sa.BigInteger(), nullable=True),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("ended_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("service_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("span_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("error_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("release_version", sa.String(length=64), nullable=True),
        sa.UniqueConstraint("project_id", "trace_id", name="uq_obs_traces_project_trace"),
        schema="observability",
    )
    op.create_index("ix_obs_traces_project_started", "traces", ["project_id", "started_at"], schema="observability")
    op.create_index("ix_obs_traces_project_status", "traces", ["project_id", "status"], schema="observability")
    op.create_index("ix_obs_traces_project_duration", "traces", ["project_id", "duration_ms"], schema="observability")

    op.create_table(
        "spans",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("project_id", sa.String(length=128), nullable=False),
        sa.Column("trace_id", sa.String(length=64), nullable=False),
        sa.Column("span_id", sa.String(length=64), nullable=False),
        sa.Column("parent_span_id", sa.String(length=64), nullable=True),
        sa.Column("service_name", sa.String(length=128), nullable=False),
        sa.Column("operation_name", sa.String(length=255), nullable=False),
        sa.Column("span_kind", sa.String(length=32), nullable=True),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("duration_ms", sa.BigInteger(), nullable=True),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("ended_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("http_method", sa.String(length=16), nullable=True),
        sa.Column("http_status_code", sa.Integer(), nullable=True),
        sa.Column("db_system", sa.String(length=64), nullable=True),
        sa.Column("db_statement", sa.Text(), nullable=True),
        sa.Column("external_url", sa.Text(), nullable=True),
        sa.Column("error_message", sa.Text(), nullable=True),
        sa.Column("release_version", sa.String(length=64), nullable=True),
        sa.Column("attributes_json", sa.Text(), nullable=True),
        sa.UniqueConstraint("project_id", "trace_id", "span_id", name="uq_obs_spans_project_trace_span"),
        schema="observability",
    )
    op.create_index("ix_obs_spans_project_trace", "spans", ["project_id", "trace_id"], schema="observability")
    op.create_index("ix_obs_spans_project_service", "spans", ["project_id", "service_name"], schema="observability")
    op.create_index("ix_obs_spans_project_status", "spans", ["project_id", "status"], schema="observability")
    op.create_index("ix_obs_spans_project_duration", "spans", ["project_id", "duration_ms"], schema="observability")

    op.create_table(
        "slow_queries",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("project_id", sa.String(length=128), nullable=False),
        sa.Column("query_hash", sa.String(length=64), nullable=False),
        sa.Column("db_system", sa.String(length=64), nullable=True),
        sa.Column("statement", sa.Text(), nullable=False),
        sa.Column("frequency", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("avg_duration_ms", sa.Float(), nullable=True),
        sa.Column("max_duration_ms", sa.BigInteger(), nullable=True),
        sa.Column("last_seen_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("project_id", "query_hash", name="uq_obs_slow_queries_project_hash"),
        schema="observability",
    )
    op.create_index("ix_obs_slow_queries_project_avg", "slow_queries", ["project_id", "avg_duration_ms"], schema="observability")
    op.create_index("ix_obs_slow_queries_project_max", "slow_queries", ["project_id", "max_duration_ms"], schema="observability")


def downgrade() -> None:
    op.drop_index("ix_obs_slow_queries_project_max", table_name="slow_queries", schema="observability")
    op.drop_index("ix_obs_slow_queries_project_avg", table_name="slow_queries", schema="observability")
    op.drop_table("slow_queries", schema="observability")
    op.drop_index("ix_obs_spans_project_duration", table_name="spans", schema="observability")
    op.drop_index("ix_obs_spans_project_status", table_name="spans", schema="observability")
    op.drop_index("ix_obs_spans_project_service", table_name="spans", schema="observability")
    op.drop_index("ix_obs_spans_project_trace", table_name="spans", schema="observability")
    op.drop_table("spans", schema="observability")
    op.drop_index("ix_obs_traces_project_duration", table_name="traces", schema="observability")
    op.drop_index("ix_obs_traces_project_status", table_name="traces", schema="observability")
    op.drop_index("ix_obs_traces_project_started", table_name="traces", schema="observability")
    op.drop_table("traces", schema="observability")
