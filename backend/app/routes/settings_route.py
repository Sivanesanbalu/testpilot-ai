from fastapi import APIRouter

from app.services.settings_service import (
    get_settings,
    save_settings
)

router = APIRouter()


@router.get("/settings")
def load_settings(
    user_id: str
):

    return get_settings(
        user_id
    )


@router.post("/settings")
def update_settings(
    user_id: str,
    settings: dict
):

    return save_settings(
        user_id,
        settings
    )