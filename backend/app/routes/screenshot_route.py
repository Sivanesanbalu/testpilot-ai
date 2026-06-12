from fastapi import APIRouter
from app.services.screenshot_service import capture_screenshot

router = APIRouter()

@router.get("/screenshot-report")
def run(url: str):
    return capture_screenshot(url)