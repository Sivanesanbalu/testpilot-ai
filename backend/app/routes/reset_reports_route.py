from fastapi import APIRouter

from app.services.firebase_service import (
    delete_all_reports
)

router = APIRouter()


@router.delete(
    "/reports/reset"
)
def reset_reports():

    return delete_all_reports()