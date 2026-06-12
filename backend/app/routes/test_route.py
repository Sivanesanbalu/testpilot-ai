from fastapi import APIRouter
from app.services.crawler import scan_website

router = APIRouter()

@router.get("/scan")
def scan(url: str):

    return scan_website(url)