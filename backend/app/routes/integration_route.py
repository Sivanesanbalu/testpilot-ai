from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.integration_service import (
    save_github_token,
    save_slack_webhook,
    save_jira_credentials,
    get_integrations
)
from app.services.issue_ticket_service import create_bug_ticket

router = APIRouter()


class BugTicketRequest(BaseModel):
    user_id: str
    provider: str
    bug: dict
    base_url: str = "http://127.0.0.1:8000"
    repository: str | None = None
    jira_project_key: str | None = None


# ------------------------
# GitHub
# ------------------------

@router.post(
    "/integration/github"
)
def connect_github(
    user_id: str,
    token: str,
    repository: str | None = None
):

    try:

        return save_github_token(
            user_id,
            token,
            repository
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# ------------------------
# Slack
# ------------------------

@router.post(
    "/integration/slack"
)
def connect_slack(
    user_id: str,
    webhook: str
):

    try:

        return save_slack_webhook(
            user_id,
            webhook
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# ------------------------
# Jira
# ------------------------

@router.post(
    "/integration/jira"
)
def connect_jira(
    user_id: str,
    email: str,
    api_token: str,
    domain: str,
    project_key: str | None = None
):

    try:

        return save_jira_credentials(
            user_id,
            email,
            api_token,
            domain,
            project_key
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# ------------------------
# Integration Status
# ------------------------

@router.get(
    "/integration/status"
)
def integration_status(
    user_id: str
):

    try:

        return get_integrations(
            user_id
        )

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


@router.post(
    "/integration/bug-ticket"
)
def create_ticket(
    request: BugTicketRequest
):
    try:
        return create_bug_ticket(
            request.user_id,
            request.provider,
            request.bug,
            request.base_url,
            request.repository,
            request.jira_project_key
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
