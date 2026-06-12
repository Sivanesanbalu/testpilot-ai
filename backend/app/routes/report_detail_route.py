from fastapi import APIRouter, HTTPException

from app.services.firebase_service import (
    get_report_by_id
)

router = APIRouter()


@router.get(
    "/report/{report_id}"
)
def get_report(
    report_id: str
):

    report = get_report_by_id(
        report_id
    )

    if not report:

        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    return report