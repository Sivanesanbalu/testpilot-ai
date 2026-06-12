from app.services.firebase_service import db
from datetime import datetime


def create_project(name, website):

    doc_ref = db.collection("projects").document()

    project = {
        "name": name,
        "website": website,
        "created_at": datetime.utcnow().isoformat()
    }

    doc_ref.set(project)

    project["id"] = doc_ref.id

    return project


def get_projects():

    projects = []

    docs = db.collection("projects").stream()

    for doc in docs:
        item = doc.to_dict()
        item["id"] = doc.id
        projects.append(item)

    return projects


def get_project(project_id):

    doc = (
        db.collection("projects")
        .document(project_id)
        .get()
    )

    if not doc.exists:
        return None

    data = doc.to_dict()
    data["id"] = doc.id

    return data


def delete_project(project_id):

    db.collection("projects") \
        .document(project_id) \
        .delete()

    return {
        "status": "deleted",
        "project_id": project_id
    }