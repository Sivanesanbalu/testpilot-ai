from fastapi import APIRouter
from app.services.interaction_engine import interaction_explore
from app.services.bug_report_service import (
    attach_bug_evidence,
    capture_bug_evidence,
    generate_bug_report,
)

router = APIRouter()

@router.get("/bug-report")
def bug_report(url: str):

    interaction_data = interaction_explore(url)

    bug_data = generate_bug_report(
        interaction_data
    )

    evidence = capture_bug_evidence(url)

    bug_data = attach_bug_evidence(
        bug_data,
        evidence["screenshot"].get("path"),
        evidence["video"].get("video_path"),
    )

    bug_data["screenshot"] = evidence["screenshot"]
    bug_data["video"] = evidence["video"]

    return bug_data
