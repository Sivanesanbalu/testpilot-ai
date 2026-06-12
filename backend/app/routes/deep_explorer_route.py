from fastapi import APIRouter
from app.services.deep_explorer import crawl_website

router = APIRouter()

@router.get("/deep-explore")
def deep_explore(url: str):

    return crawl_website(url)