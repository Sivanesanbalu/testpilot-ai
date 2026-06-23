"""observability rbac roles permissions members audit logs

Revision ID: 7f2e2d6a0b1a
Revises: 5a3f0d2c1a4e
Create Date: 2026-06-17

"""

from __future__ import annotations

from alembic import op
import sqlalchemy as sa

revision = "7f2e2d6a0b1a"
down_revision = "5a3f0d2c1a4e"
branch_labels = None
depends_on = None
OBS_SCHEMA = "observability"

def upgrade() -> None:
    # Core RBAC tables (public schema).

    op.create_table(
        "roles",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(length=64), nullable=False),
        sa.Column("description", sa.String(length=255), nullable=True),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False
        ),
        sa.UniqueConstraint("name", name="uq_roles_name"),
        schema=OBS_SCHEMA,
    )

    op.create_table(
        "permissions",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("permission_key", sa.String(length=128), nullable=False),
        sa.Column("description", sa.String(length=255), nullable=True),
        sa.UniqueConstraint(
            "permission_key", name="uq_permissions_permission_key"
        ),
        schema=OBS_SCHEMA,
    )

    op.create_table(
        "project_members",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("project_id", sa.String(length=128), nullable=False),
        sa.Column("user_id", sa.String(length=128), nullable=False),
        sa.Column("role_id", sa.Integer(), sa.ForeignKey("observability.roles.id"), nullable=False),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False
        ),
        sa.UniqueConstraint(
            "project_id", "user_id", name="uq_project_members_project_user"
        ),
        schema=OBS_SCHEMA,
    )

    op.create_table(
        "role_permissions",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("role_id", sa.Integer(), sa.ForeignKey("observability.roles.id"), nullable=False),
        sa.Column(
            "permission_id", sa.Integer(), sa.ForeignKey("observability.permissions.id"), nullable=False
        ),
        sa.UniqueConstraint(
            "role_id", "permission_id", name="uq_role_permissions_role_perm"
        ),
        schema=OBS_SCHEMA,
    )

    op.create_table(
        "audit_logs",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("project_id", sa.String(length=128), nullable=False),
        sa.Column("user_id", sa.String(length=128), nullable=False),
        sa.Column("action_key", sa.String(length=128), nullable=False),
        sa.Column("metadata_json", sa.Text(), nullable=True),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), nullable=False
        ),
        schema=OBS_SCHEMA,
    )

    # Seed permissions
    permission_keys = [
        "dashboard.view",
        "api_keys.view",
        "api_keys.create",
        "api_keys.rotate",
        "api_keys.revoke",
        "api_keys.delete",
        "alert_rules.view",
        "alert_rules.create",
        "alert_rules.update",
        "alert_rules.delete",
        "alerts.view",
        "alerts.acknowledge",
        "alerts.resolve",
        "incidents.view",
        "incidents.create",
        "incidents.update",
        "incidents.resolve",
        "replay.view",
        "reports.export",
        "settings.view",
        "settings.update",
        "users.view",
        "users.invite",
        "users.remove",
        "users.roles.manage",
    ]

    now_sql = "(now())"

    for pk in permission_keys:
        op.execute(
            "INSERT INTO observability.permissions (permission_key, description) VALUES (%s, %s) "
            "ON CONFLICT (permission_key) DO NOTHING"
            % (sa.text("'%s'" % pk), sa.text("'%s'" % pk.replace(".", " ")))
        )

    # Seed roles
    roles = [
        ("Owner", "Full access (all permissions)"),
        ("Admin", "Admin access (all except ownership transfer)"),
        ("Developer", "Developers access"),
        ("Analyst", "Analyst access"),
        ("Viewer", "Viewer access"),
    ]

    role_ids = {}
    for role_name, desc in roles:
        op.execute(
            "INSERT INTO observability.roles (name, description, created_at) VALUES (%s, %s, %s) "
            "ON CONFLICT (name) DO NOTHING"
            % (sa.text("'%s'" % role_name), sa.text("'%s'" % desc), sa.text(now_sql))
        )

    # Fetch role ids
    bind = op.get_bind()
    for role_name, _desc in roles:
        res = bind.execute(sa.text("SELECT id FROM observability.roles WHERE name=:n"), {"n": role_name}).fetchone()
        role_ids[role_name] = res[0]

    # Role -> permissions mapping
    role_permission_map = {
        "Owner": permission_keys,
        "Admin": [pk for pk in permission_keys if not pk.startswith("ownership.")],
        "Developer": [
            "dashboard.view",
            "alerts.view",
            "alerts.acknowledge",
            "incidents.view",
            "incidents.update",
            "replay.view",
            "alert_rules.view",
        ],
        "Analyst": [
            "dashboard.view",
            "alerts.view",
            "incidents.view",
            "replay.view",
            "reports.export",
        ],
        "Viewer": [
            "dashboard.view",
        ],
    }

    for role_name, pks in role_permission_map.items():
        rid = role_ids[role_name]
        for pk in pks:
            res = bind.execute(sa.text("SELECT id FROM observability.permissions WHERE permission_key=:pk"), {"pk": pk}).fetchone()
            if not res:
                continue
            pid = res[0]
            op.execute(
                "INSERT INTO observability.role_permissions (role_id, permission_id) VALUES (%s, %s) "
                "ON CONFLICT (role_id, permission_id) DO NOTHING"
                % (rid, pid)
            )


def downgrade() -> None:
    op.drop_table("audit_logs")
    op.drop_table("role_permissions")
    op.drop_table("project_members")
    op.drop_table("permissions")
    op.drop_table("roles")

