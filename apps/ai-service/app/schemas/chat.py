"""Schema tư vấn RAG và tóm tắt đánh giá."""

from typing import Literal

from pydantic import BaseModel, Field


class HistoryTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=2000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    history: list[HistoryTurn] = Field(default_factory=list, max_length=12)


class RecommendedProduct(BaseModel):
    id: str
    slug: str
    name: str
    brand: str
    priceFrom: int | None
    highlightSpecs: list[str]
    reason: str


class ChatResponse(BaseModel):
    answer: str
    recommended_products: list[RecommendedProduct]
    intent: str
    mode: Literal["llm", "mock"]


class ReviewSummary(BaseModel):
    productId: str
    productName: str
    reviewCount: int
    pros: list[str]
    cons: list[str]
    summary: str
    mode: Literal["llm", "mock"]
