from fastapi import APIRouter, HTTPException

from app.services.integration_service import (
    save_github_token,
    save_slack_webhook,
    save_jira_credentials,
    get_integrations
)

router = APIRouter()


# ------------------------
# GitHub
# ------------------------

@router.post(
    "/integration/github"
)
def connect_github(
    user_id: str,
    token: str
):

    try:

        return save_github_token(
            user_id,
            token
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
    domain: str
):

    try:

        return save_jira_credentials(
            user_id,
            email,
            api_token,
            domain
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