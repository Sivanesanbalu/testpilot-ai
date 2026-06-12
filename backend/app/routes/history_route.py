from fastapi import APIRouter
from app.services.firebase_service import get_reports

router = APIRouter()

@router.get("/report-history")
def run():
    return get_reports()