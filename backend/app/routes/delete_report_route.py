from fastapi import APIRouter
from app.services.firebase_service import delete_report

router = APIRouter()

@router.delete("/report/{report_id}")
def remove(report_id: str):
    return delete_report(report_id)