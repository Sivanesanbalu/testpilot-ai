from app.services.firebase_service import db


def get_settings(user_id: str):

    doc = db.collection(
        "settings"
    ).document(
        user_id
    ).get()

    if not doc.exists:

        default_settings = {

            "name": "Sivanesan B",
            "email": "apsiva69@gmail.com",
            "company": "TestPilot AI",

            "aiAutoFix": True,
            "aiBugDetection": True,
            "autoGenerateTests": True,

            "emailNotifications": True,
            "slackNotifications": False,
            "qaCompletionAlerts": True,

            "darkMode": True,
            "autoSaveReports": True,
        }

        db.collection(
            "settings"
        ).document(
            user_id
        ).set(
            default_settings
        )

        return default_settings

    return doc.to_dict()


def save_settings(
    user_id: str,
    settings: dict
):

    db.collection(
        "settings"
    ).document(
        user_id
    ).set(
        settings,
        merge=True
    )

    return {
        "status": "saved"
    }