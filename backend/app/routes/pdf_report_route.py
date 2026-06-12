from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from app.services.pdf_report_service import (
    export_pdf_report
)

router = APIRouter()


def _download_pdf(url: str):
    try:
        file_path = export_pdf_report(url)

        return FileResponse(
            file_path,
            media_type="application/pdf",
            filename="testpilot-qa-report.pdf",
        )
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )


@router.get("/pdf-report")
def pdf_report(url: str):
    return _download_pdf(url)


@router.get("/export-pdf-report")
def export_report(url: str):
    return _download_pdf(url)
