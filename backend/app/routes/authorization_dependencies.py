from __future__ import annotations

from app.services.rbac_service import require_permission_factory

# Dashboard / UI access
require_dashboard_view = require_permission_factory("dashboard.view")

# API Keys
require_api_keys_view = require_permission_factory("api_keys.view")
require_api_keys_create = require_permission_factory("api_keys.create")
require_api_keys_rotate = require_permission_factory("api_keys.rotate")
require_api_keys_revoke = require_permission_factory("api_keys.revoke")
require_api_keys_delete = require_permission_factory("api_keys.delete")

# Alert Rules
require_alert_rules_view = require_permission_factory("alert_rules.view")
require_alert_rules_create = require_permission_factory("alert_rules.create")
require_alert_rules_update = require_permission_factory("alert_rules.update")
require_alert_rules_delete = require_permission_factory("alert_rules.delete")

# Alert Events
require_alerts_view = require_permission_factory("alerts.view")
require_alerts_acknowledge = require_permission_factory("alerts.acknowledge")
require_alerts_resolve = require_permission_factory("alerts.resolve")

# Incidents
require_incidents_view = require_permission_factory("incidents.view")
require_incidents_create = require_permission_factory("incidents.create")
require_incidents_update = require_permission_factory("incidents.update")
require_incidents_resolve = require_permission_factory("incidents.resolve")

# Replay
require_replay_view = require_permission_factory("replay.view")

# Reports
require_reports_export = require_permission_factory("reports.export")

# Settings
require_settings_view = require_permission_factory("settings.view")
require_settings_update = require_permission_factory("settings.update")

# Users / Team
require_users_view = require_permission_factory("users.view")
require_users_invite = require_permission_factory("users.invite")
require_users_remove = require_permission_factory("users.remove")
require_users_roles_manage = require_permission_factory("users.roles.manage")

