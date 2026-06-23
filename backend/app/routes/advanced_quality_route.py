from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel

from app.services.advanced_quality_service import (
    capture_screenshot_with_history,
    export_excel_report,
    get_screenshot_history,
    get_test_schedules,
    run_load_test,
    run_stress_test,
    save_test_schedule,
    scan_broken_links,
)

router = APIRouter()


class ScheduleRequest(BaseModel):
    project_id: str
    url: str
    frequency: str = "daily"
    test_types: list[str] = [
        "lighthouse",
        "accessibility",
        "broken_links",
    ]
    time_of_day: str = "09:00"
    timezone: str = "UTC"
    enabled: bool = True


@router.get("/broken-link-scan")
def broken_link_scan(
    url: str,
    max_links: int = 50,
):
    try:
        return scan_broken_links(
            url,
            max_links=max_links,
        )
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )


@router.get("/export-excel-report")
def export_excel(url: str):
    try:
        file_path = export_excel_report(url)

        return FileResponse(
            file_path,
            media_type=(
                "application/vnd.openxmlformats-officedocument."
                "spreadsheetml.sheet"
            ),
            filename="testpilot-qa-report.xlsx",
        )
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )


@router.post("/screenshot-history/capture")
def screenshot_history_capture(
    url: str,
    project_id: str | None = None,
    label: str | None = None,
):
    try:
        return capture_screenshot_with_history(
            url,
            project_id=project_id,
            label=label,
        )
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )


@router.get("/screenshot-history")
def screenshot_history(
    project_id: str | None = None,
    url: str | None = None,
    limit: int = 20,
):
    try:
        return get_screenshot_history(
            project_id=project_id,
            url=url,
            limit=limit,
        )
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )


@router.get("/load-test")
def load_test(
    url: str,
    virtual_users: int = 5,
    requests_per_user: int = 5,
):
    try:
        return run_load_test(
            url,
            virtual_users=virtual_users,
            requests_per_user=requests_per_user,
        )
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )


@router.get("/stress-test")
def stress_test(
    url: str,
    start_users: int = 5,
    step_users: int = 5,
    steps: int = 4,
):
    try:
        return run_stress_test(
            url,
            start_users=start_users,
            step_users=step_users,
            steps=steps,
        )
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )


@router.post("/test-schedule")
def test_schedule(
    request: ScheduleRequest,
):
    try:
        return save_test_schedule(
            request.project_id,
            request.url,
            request.frequency,
            request.test_types,
            request.time_of_day,
            request.timezone,
            request.enabled,
        )
    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )


@router.get("/test-schedules")
def test_schedules(project_id: str | None = None):
    try:
        return get_test_schedules(project_id)
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )
