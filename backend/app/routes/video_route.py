from fastapi import APIRouter
from app.services.video_service import record_video

router = APIRouter()

@router.get("/video-report")
def run(url: str):
    return record_video(url)