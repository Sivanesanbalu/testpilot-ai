from fastapi import APIRouter

from app.services.website_understanding import WebsiteUnderstandingAgent

router = APIRouter()


@router.get("/website-understanding")
async def website_understanding(
    url: str,
    include_generated_code: bool = False,
    persist: bool = False,
    max_pages: int = 8
):
    agent = WebsiteUnderstandingAgent()

    return await agent.analyze(
        url,
        include_generated_code=include_generated_code,
        persist=persist,
        max_pages=max_pages
    )
