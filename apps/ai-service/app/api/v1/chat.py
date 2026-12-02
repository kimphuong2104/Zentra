"""Tư vấn chọn máy và tóm tắt đánh giá."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.schemas.chat import ChatRequest, ChatResponse, ReviewSummary
from app.services.rag_agent import advise, summarize_reviews

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("", response_model=ChatResponse)
async def chat(body: ChatRequest, session: AsyncSession = Depends(get_session)) -> ChatResponse:
    result = await advise(session, body.message.strip(), [turn.model_dump() for turn in body.history])
    return ChatResponse(**result)


@router.post("/summarize-reviews/{product_id}", response_model=ReviewSummary)
async def summarize(product_id: str, session: AsyncSession = Depends(get_session)) -> ReviewSummary:
    result = await summarize_reviews(session, product_id)
    if result is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy sản phẩm.")
    return ReviewSummary(**result)
