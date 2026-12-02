"""Tìm kiếm lai ngữ nghĩa và từ khóa."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.schemas.search import SearchHit, SearchMeta, SearchRequest, SearchResponse
from app.services.hybrid_search import hybrid_search

router = APIRouter(prefix="/search", tags=["search"])


def _response(matches, total: int, page: int, limit: int, mode: str) -> SearchResponse:
    return SearchResponse(
        data=[
            SearchHit(
                id=item.id,
                slug=item.slug,
                name=item.name,
                brand=item.brand,
                brandSlug=item.brand_slug,
                category=item.category,
                categoryType=item.category_type,
                priceFrom=item.price_from,
                stock=item.stock,
                image=item.image,
                score=item.score,
                description=item.description,
            )
            for item in matches
        ],
        meta=SearchMeta(page=page, limit=limit, total=total),
        embeddingMode=mode,
    )


@router.post("", response_model=SearchResponse)
async def search_products(body: SearchRequest, session: AsyncSession = Depends(get_session)) -> SearchResponse:
    matches, total, mode = await hybrid_search(
        session,
        body.query,
        category_type=body.categoryType,
        category_slug=body.categorySlug,
        brand_slug=body.brandSlug,
        min_price=body.minPrice,
        max_price=body.maxPrice,
        in_stock=body.inStockOnly,
        page=body.page,
        limit=body.limit,
    )
    return _response(matches, total, body.page, body.limit, mode)


@router.get("", response_model=SearchResponse)
async def search_products_get(
    q: str = Query(min_length=1, max_length=300),
    categoryType: str | None = None,
    categorySlug: str | None = None,
    brandSlug: str | None = None,
    minPrice: int | None = Query(default=None, ge=0),
    maxPrice: int | None = Query(default=None, ge=0),
    inStockOnly: bool = False,
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=12, ge=1, le=50),
    session: AsyncSession = Depends(get_session),
) -> SearchResponse:
    matches, total, mode = await hybrid_search(
        session,
        q,
        category_type=categoryType,
        category_slug=categorySlug,
        brand_slug=brandSlug,
        min_price=minPrice,
        max_price=maxPrice,
        in_stock=inStockOnly,
        page=page,
        limit=limit,
    )
    return _response(matches, total, page, limit, mode)
