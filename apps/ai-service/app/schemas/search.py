"""Schema tìm kiếm lai."""

from pydantic import BaseModel, Field


class SearchRequest(BaseModel):
    query: str = Field(min_length=1, max_length=300)
    categoryType: str | None = None
    categorySlug: str | None = None
    brandSlug: str | None = None
    minPrice: int | None = Field(default=None, ge=0)
    maxPrice: int | None = Field(default=None, ge=0)
    inStockOnly: bool = False
    page: int = Field(default=1, ge=1)
    limit: int = Field(default=12, ge=1, le=50)


class SearchHit(BaseModel):
    id: str
    slug: str
    name: str
    brand: str
    brandSlug: str
    category: str
    categoryType: str
    priceFrom: int | None
    stock: int
    image: str | None
    score: float
    description: str


class SearchMeta(BaseModel):
    page: int
    limit: int
    total: int


class SearchResponse(BaseModel):
    data: list[SearchHit]
    meta: SearchMeta
    embeddingMode: str
