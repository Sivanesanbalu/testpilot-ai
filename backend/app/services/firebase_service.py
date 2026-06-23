import firebase_admin
from firebase_admin import credentials
from firebase_admin import firestore
from pathlib import Path


class FirebaseUnavailableError(RuntimeError):
    pass


class UnavailableFirestore:

    def collection(self, *_args, **_kwargs):
        raise FirebaseUnavailableError(
            "Firebase is not configured. Add firebase-key.json or configure Firebase credentials."
        )


def _init_firestore():
    key_path = Path("firebase-key.json")

    if not key_path.exists():
        return UnavailableFirestore()

    cred = credentials.Certificate(
        str(key_path)
    )

    if not firebase_admin._apps:
        firebase_admin.initialize_app(cred)

    return firestore.client()


db = _init_firestore()


def _firebase_available():
    return not isinstance(
        db,
        UnavailableFirestore
    )


def save_report(report):
    if not _firebase_available():
        return {
            "status": "skipped",
            "reason": "Firebase is not configured"
        }

    doc_ref = db.collection(
        "reports"
    ).document()

    doc_ref.set(report)

    return {
        "status": "saved",
        "report_id": doc_ref.id
    }


def save_website_understanding(result):
    if not _firebase_available():
        return {
            "status": "skipped",
            "reason": "Firebase is not configured"
        }

    doc_ref = db.collection(
        "website_understanding"
    ).document()

    doc_ref.set(result)

    return {
        "status": "saved",
        "understanding_id": doc_ref.id
    }


def get_reports():
    if not _firebase_available():
        return []

    reports = []

    docs = db.collection(
        "reports"
    ).stream()

    for doc in docs:

        report = doc.to_dict()

        report["id"] = doc.id

        reports.append(report)

    return reports


def get_report_by_id(report_id):
    if not _firebase_available():
        return None

    doc = db.collection(
        "reports"
    ).document(
        report_id
    ).get()

    if not doc.exists:
        return None

    report = doc.to_dict()

    report["id"] = doc.id

    return report


def delete_report(report_id):
    if not _firebase_available():
        return {
            "status": "skipped",
            "reason": "Firebase is not configured",
            "report_id": report_id
        }

    db.collection(
        "reports"
    ).document(
        report_id
    ).delete()

    return {
        "status": "deleted",
        "report_id": report_id
    }


# ------------------------
# Delete All Reports
# ------------------------

def delete_all_reports():
    if not _firebase_available():
        return {
            "status": "skipped",
            "reason": "Firebase is not configured",
            "deleted": 0
        }

    docs = db.collection(
        "reports"
    ).stream()

    deleted_count = 0

    for doc in docs:

        db.collection(
            "reports"
        ).document(
            doc.id
        ).delete()

        deleted_count += 1

    return {
        "status": "success",
        "deleted": deleted_count
    }
