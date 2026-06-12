from fastapi import APIRouter
from app.services.behaviour_explorer import explore_behaviour

router = APIRouter()

@router.get("/behaviour-explore")
def behaviour_explore(url: str):

    return explore_behaviour(url)