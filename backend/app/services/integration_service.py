from app.services.firebase_service import db


# ------------------------
# GitHub
# ------------------------

def save_github_token(
    user_id: str,
    token: str,
    repository: str = None
):
    data = {
        "github_token": token
    }

    if repository:
        data["github_repository"] = repository

    db.collection(
        "integrations"
    ).document(
        user_id
    ).set(
        data,
        merge=True
    )

    return {
        "status": "connected",
        "provider": "github"
    }


def get_github_token(
    user_id: str
):

    doc = db.collection(
        "integrations"
    ).document(
        user_id
    ).get()

    if not doc.exists:
        return None

    return doc.to_dict().get(
        "github_token"
    )


# ------------------------
# Slack
# ------------------------

def save_slack_webhook(
    user_id: str,
    webhook: str
):

    db.collection(
        "integrations"
    ).document(
        user_id
    ).set(
        {
            "slack_webhook": webhook
        },
        merge=True
    )

    return {
        "status": "connected",
        "provider": "slack"
    }


# ------------------------
# Jira
# ------------------------

def save_jira_credentials(
    user_id: str,
    email: str,
    api_token: str,
    domain: str,
    project_key: str = None
):
    data = {
        "jira_email": email,
        "jira_token": api_token,
        "jira_domain": domain
    }

    if project_key:
        data["jira_project_key"] = project_key

    db.collection(
        "integrations"
    ).document(
        user_id
    ).set(
        data,
        merge=True
    )

    return {
        "status": "connected",
        "provider": "jira"
    }


# ------------------------
# Integration Status
# ------------------------

def get_integrations(
    user_id: str
):

    doc = db.collection(
        "integrations"
    ).document(
        user_id
    ).get()

    if not doc.exists:

        return {

            "github_connected":
                False,

            "slack_connected":
                False,

            "jira_connected":
                False,

            "cicd_connected":
                False,

            "data":
                {}
        }

    data = doc.to_dict()

    return {

        "github_connected":
            bool(
                data.get(
                    "github_token"
                )
            ),

        "slack_connected":
            bool(
                data.get(
                    "slack_webhook"
                )
            ),

        "jira_connected":
            bool(
                data.get(
                    "jira_email"
                )
            ),

        "cicd_connected":
            bool(
                data.get(
                    "cicd",
                    {}
                ).get(
                    "target_url"
                )
            ),

        "data":
            data
    }


def get_integration_data(
    user_id: str
):
    doc = db.collection(
        "integrations"
    ).document(
        user_id
    ).get()

    if not doc.exists:
        return {}

    return doc.to_dict()


# ------------------------
# Disconnect Integration
# ------------------------

def disconnect_integration(
    user_id: str
):

    db.collection(
        "integrations"
    ).document(
        user_id
    ).delete()

    return {
        "status": "disconnected"
    }
