from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.collaboration_analytics_service import (
    create_collaboration_assignment,
    get_collaboration_assignments,
    get_quality_analytics,
    update_collaboration_assignment,
)


router = APIRouter()


class AssignmentRequest(BaseModel):
    project_id: str | None = None
    report_id: str | None = None
    title: str
    description: str | None = ""
    assignee: str | None = "Unassigned"
    priority: str | None = "Medium"
    status: str | None = "open"
    due_date: str | None = None


@router.get("/quality-analytics")
def quality_analytics(project_id: str | None = None):
    try:
        return get_quality_analytics(project_id)
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.get("/assignments")
def assignments(
    project_id: str | None = None,
    status: str | None = None,
):
    try:
        return get_collaboration_assignments(
            project_id=project_id,
            status=status,
        )
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.post("/assignments")
def create_assignment(request: AssignmentRequest):
    try:
        return create_collaboration_assignment(
            request.dict()
        )
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.patch("/assignments/{assignment_id}")
def update_assignment(
    assignment_id: str,
    request: AssignmentRequest,
):
    try:
        return update_collaboration_assignment(
            assignment_id,
            request.dict(exclude_unset=True),
        )
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))
