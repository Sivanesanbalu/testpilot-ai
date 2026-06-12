from datetime import datetime
from app.services.firebase_service import db


FREE_SCAN_LIMIT = 100


def get_user_plan(user_id: str):

    doc = (
        db.collection("users")
        .document(user_id)
        .get()
    )

    if not doc.exists:

        data = {
            "user_id": user_id,
            "plan": "free",
            "scans_used": 0,
            "max_scans": FREE_SCAN_LIMIT,
            "subscription_active": False,
            "created_at": datetime.utcnow().isoformat()
        }

        (
            db.collection("users")
            .document(user_id)
            .set(data)
        )

        return data

    data = doc.to_dict()

    if (
        data.get("plan", "free") == "free"
        and data.get("max_scans", 0) < FREE_SCAN_LIMIT
    ):
        data["max_scans"] = FREE_SCAN_LIMIT

        (
            db.collection("users")
            .document(user_id)
            .update({
                "max_scans": FREE_SCAN_LIMIT
            })
        )

    return data


def can_run_scan(user_id: str):

    user = get_user_plan(
        user_id
    )

    if user.get("plan") == "pro":
        return True

    return (
        user.get("scans_used", 0)
        < user.get("max_scans", FREE_SCAN_LIMIT)
    )


def increment_scan(user_id: str):

    user_ref = (
        db.collection("users")
        .document(user_id)
    )

    user = get_user_plan(
        user_id
    )

    scans_used = (
        user.get("scans_used", 0)
        + 1
    )

    user_ref.update({
        "scans_used":
            scans_used
    })

    return scans_used


def activate_pro_plan(user_id: str):

    user = get_user_plan(
        user_id
    )

    (
        db.collection("users")
        .document(user_id)
        .set({

            **user,

            "plan": "pro",

            "subscription_active": True,

            "max_scans": 999999,

            "upgraded_at":
                datetime.utcnow().isoformat()

        }, merge=True)
    )

    return {
        "status": "activated",
        "plan": "pro",
        "max_scans": 999999
    }


def activate_enterprise_plan(user_id: str):

    user = get_user_plan(
        user_id
    )

    (
        db.collection("users")
        .document(user_id)
        .set({

            **user,

            "plan": "enterprise",

            "subscription_active": True,

            "max_scans": 999999999,

            "upgraded_at":
                datetime.utcnow().isoformat()

        }, merge=True)
    )

    return {
        "status": "activated",
        "plan": "enterprise",
        "max_scans": 999999999
    }


def reset_scan_usage(user_id: str):

    (
        db.collection("users")
        .document(user_id)
        .update({
            "scans_used": 0
        })
    )

    return {
        "status": "reset"
    }


def get_plan_summary(user_id: str):

    user = get_user_plan(
        user_id
    )

    return {
        "user_id":
            user.get("user_id"),

        "plan":
            user.get("plan", "free"),

        "subscription_active":
            user.get(
                "subscription_active",
                False
            ),

        "scans_used":
            user.get(
                "scans_used",
                0
            ),

        "max_scans":
            user.get(
                "max_scans",
                FREE_SCAN_LIMIT
            ),

        "remaining_scans":
            max(
                user.get(
                    "max_scans",
                    FREE_SCAN_LIMIT
                )
                - user.get(
                    "scans_used",
                    0
                ),
                0
            )
    }
