from fastapi import APIRouter
from app.services.ai_analysis_service import ai_analysis

router = APIRouter()

@router.get("/ai-analysis")
def run(url: str):
    return ai_analysis(url)