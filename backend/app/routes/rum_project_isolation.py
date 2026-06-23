from __future__ import annotations

from fastapi import Depends, Header, HTTPException, status

from app.routes.rum_api_keys_route import require_rum_project_id


# Reusable dependency for future ingestion/query endpoints.
# Validates X-RUM-API-KEY and returns project_id.

def get_project_id_from_rum_api_key(
    project_id: str = Depends(require_rum_project_id),
) -> str:
    return project_id

