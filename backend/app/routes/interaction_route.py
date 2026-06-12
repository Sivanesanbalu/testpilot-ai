from fastapi import APIRouter, HTTPException

from app.services.interaction_engine import (
    interaction_explore
)

router = APIRouter()


@router.get(
    "/interaction-explore"
)
def run(
    url: str
):

    try:

        return interaction_explore(
            url
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )