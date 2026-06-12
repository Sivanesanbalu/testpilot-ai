from fastapi import APIRouter, HTTPException

from app.services.autonomous_qa_service import (
    autonomous_qa
)

from app.services.plan_service import (
    can_run_scan,
    increment_scan
)

router = APIRouter()


@router.get("/autonomous-qa")
def run(
    url: str,
    user_id: str
):

    try:

        # Free / Pro Check

        if not can_run_scan(
            user_id
        ):

            return {
                "status": "blocked",
                "message":
                "Free plan limit reached. Upgrade to continue."
            }

        # Increment Usage

        increment_scan(
            user_id
        )

        # Run QA

        return autonomous_qa(
            url=url,
            user_id=user_id
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )