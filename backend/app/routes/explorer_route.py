from fastapi import APIRouter
from app.services.explorer import explore_website

router = APIRouter()

@router.get("/explore")
def explore(url: str):

    return explore_website(url)