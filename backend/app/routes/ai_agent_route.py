from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.ai_agent_service import ask_agent

router = APIRouter()

class ChatRequest(BaseModel):
    query: str

class ChatResponse(BaseModel):
    response: str

@router.post("/ai-agent/chat", response_model=ChatResponse)
async def ai_agent_chat(req: ChatRequest):
    if not req.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    try:
        response = ask_agent(req.query)
        return ChatResponse(response=response)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
