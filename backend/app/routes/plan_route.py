from fastapi import APIRouter
from app.services.explorer import explore_website
from app.services.feature_detector import detect_features
from app.services.plan_executor import execute_plan

router = APIRouter()

@router.get("/execute-plan")
def execute_plan_route(url: str):

    scan_data = explore_website(url)

    analysis = detect_features(scan_data)

    results = execute_plan(
        analysis["test_cases"]
    )

    return {
        "website_type": analysis["website_type"],
        "results": results
    }