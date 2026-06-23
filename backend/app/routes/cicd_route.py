from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.cicd_service import (
    github_actions_workflow,
    jenkinsfile,
    run_cicd_tests,
    save_cicd_config,
)

router = APIRouter()


class CICDConfigRequest(BaseModel):
    user_id: str = "ci"
    target_url: str
    provider: str = "github_actions"
    fail_on_bugs: bool = True
    max_tests: int = 8


class CICDTriggerRequest(BaseModel):
    user_id: str = "ci"
    provider: str = "github_actions"
    url: str | None = None
    target_url: str | None = None
    repository: str | None = None
    branch: str | None = None
    commit_sha: str | None = None
    run_id: str | None = None
    workflow: str | None = None
    fail_on_bugs: bool | None = None
    max_tests: int | None = None


@router.post(
    "/cicd/config"
)
def configure_cicd(
    request: CICDConfigRequest
):
    try:
        return save_cicd_config(
            request.user_id,
            request.target_url,
            request.provider,
            request.fail_on_bugs,
            request.max_tests
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


@router.post(
    "/cicd/trigger"
)
async def trigger_cicd(
    request: CICDTriggerRequest
):
    try:
        return await run_cicd_tests(
            request.dict()
        )
    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


@router.get(
    "/cicd/github-actions"
)
def github_actions_template(
    api_base_url: str = "http://127.0.0.1:8000",
    target_url: str = "https://example.com",
    user_id: str = "ci"
):
    return {
        "filename": ".github/workflows/testpilot-ai.yml",
        "provider": "github_actions",
        "content": github_actions_workflow(
            api_base_url,
            target_url,
            user_id
        ),
    }


@router.get(
    "/cicd/jenkinsfile"
)
def jenkins_template(
    api_base_url: str = "http://127.0.0.1:8000",
    target_url: str = "https://example.com",
    user_id: str = "ci"
):
    return {
        "filename": "Jenkinsfile",
        "provider": "jenkins",
        "content": jenkinsfile(
            api_base_url,
            target_url,
            user_id
        ),
    }
