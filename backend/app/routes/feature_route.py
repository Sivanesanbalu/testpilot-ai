from fastapi import APIRouter
from app.services.explorer import explore_website
from app.services.feature_detector import detect_features

router = APIRouter()

@router.get("/analyze")
def analyze(url: str):

    scan_data = explore_website(url)

    result = detect_features(
        scan_data
    )

    return {
        "analysis": result
    }