from fastapi import APIRouter

from app.services.qa_report_service import (
    generate_qa_report
)

router = APIRouter()


@router.get("/qa-report")
def run(url: str):

    return generate_qa_report(url)