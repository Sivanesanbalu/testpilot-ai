from fastapi import APIRouter

from app.services.project_service import (
    create_project,
    get_projects,
    get_project,
    delete_project
)

router = APIRouter()


@router.post("/project")
def create_project_route(
    name: str,
    website: str
):
    return create_project(
        name,
        website
    )


@router.get("/projects")
def get_projects_route():
    return get_projects()


@router.get("/project/{project_id}")
def get_project_route(
    project_id: str
):
    return get_project(
        project_id
    )


@router.delete("/project/{project_id}")
def delete_project_route(
    project_id: str
):
    return delete_project(
        project_id
    )