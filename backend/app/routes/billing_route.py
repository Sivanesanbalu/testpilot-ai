from fastapi import APIRouter

from app.services.plan_service import (
    get_user_plan,
    activate_pro_plan
)

router = APIRouter()


@router.get("/billing/plan")
def get_plan(user_id: str):

    return get_user_plan(
        user_id
    )


@router.post("/billing/upgrade")
def upgrade(user_id: str):

    return activate_pro_plan(
        user_id
    )