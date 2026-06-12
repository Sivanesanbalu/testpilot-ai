import firebase_admin
from firebase_admin import credentials
from firebase_admin import firestore

cred = credentials.Certificate(
    "firebase-key.json"
)

if not firebase_admin._apps:
    firebase_admin.initialize_app(cred)

db = firestore.client()


def save_report(report):

    doc_ref = db.collection(
        "reports"
    ).document()

    doc_ref.set(report)

    return {
        "status": "saved",
        "report_id": doc_ref.id
    }


def get_reports():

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