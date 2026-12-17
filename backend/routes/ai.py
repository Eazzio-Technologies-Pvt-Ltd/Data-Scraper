from typing import Literal
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from ai.summary import compute_stats, generate_summary
from ai.chat import generate_chat_reply

router = APIRouter()


class SummaryRequest(BaseModel):
    keyword: str
    location: str
    results: list


class ChatMessageItem(BaseModel):
    sender: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    keyword: str = ""
    location: str = ""
    results: list = []
    messages: list[ChatMessageItem]


@router.post("/api/ai/summary")
async def get_ai_summary(request: SummaryRequest):
    stats = compute_stats(request.results, request.keyword, request.location)
    summary = generate_summary(stats)
    return {"summary": summary}


@router.post("/api/ai/chat")
async def chat_with_ai(request: ChatRequest):
    if not request.messages:
        raise HTTPException(status_code=400, detail="At least one message is required.")
    try:
        reply = generate_chat_reply(
            messages=request.messages,
            results=request.results,
            keyword=request.keyword,
            location=request.location,
        )
        return {"reply": reply}
    except Exception as exc:
        print(f"[ai_chat] Failed: {exc}")
        raise HTTPException(status_code=502, detail="Failed to generate AI chat response.") from exc
