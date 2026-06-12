from fastapi import APIRouter

from app.services.accessibility_service import (
    accessibility_check
)

router = APIRouter()

@router.get("/accessibility-report")
def run(url: str):

    return accessibility_check(url)