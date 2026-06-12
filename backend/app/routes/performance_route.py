from fastapi import APIRouter

from app.services.performance_service import (
    performance_report
)

router = APIRouter()

@router.get("/performance-report")
def run(url: str):

    return performance_report(url)