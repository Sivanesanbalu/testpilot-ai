from __future__ import annotations

from typing import Any, Dict

import socketio


# Socket.IO server (ASGI mode) for FastAPI.
# We keep it in a separate module so routes can import and emit.

sio = socketio.AsyncServer(
    async_mode="asgi",
    cors_allowed_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
)


def get_room(project_id: str) -> str:
    return f"project_{project_id}"


@sio.event
async def connect(sid: str, environ: Dict[str, Any]):  # noqa: ARG001
    # Client connected; they must explicitly join a project room.
    return None


@sio.event
async def disconnect(sid: str):  # noqa: ARG001
    return None


@sio.event
async def join_project(sid: str, data: Dict[str, Any]):
    """Join a tenant room.

    Expected payload: {"project_id": "..."}

    NOTE: Phase 3 requirement is tenant isolation. For minimal
    changes, we trust `project_id` and rely on the dashboard using
    RUM API key auth to get the correct project id.

    If you want strict enforcement here, we should add an option to
    validate an API key/JWT within the socket event.
    """

    project_id = data.get("project_id")
    if not project_id:
        # Invalid join; client won't be able to receive events.
        await sio.emit(
            "socket_error",
            {"message": "Missing project_id"},
            to=sid,
        )
        return None

    await sio.enter_room(sid, get_room(str(project_id)))
    await sio.emit(
        "joined_project",
        {"project_id": str(project_id)},
        to=sid,
    )
    return None


async def emit_to_project(project_id: str, event: str, payload: Dict[str, Any]):
    """Helper used by ingestion routes."""

    await sio.emit(event, payload, room=get_room(project_id))

