"""Đồng bộ embedding cho một sản phẩm hoặc toàn bộ hàng đang bán."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.schemas.ingestion import SyncAllResult, SyncProductResult
from app.services.embedding import sync_all, sync_product

router = APIRouter(prefix="/ingestion", tags=["ingestion"])


@router.post("/sync-product/{product_id}", response_model=SyncProductResult)
async def sync_one(product_id: str, session: AsyncSession = Depends(get_session)) -> SyncProductResult:
    try:
        result = await sync_product(session, product_id)
    except Exception as error:
        raise HTTPException(status_code=502, detail=str(error)[:300]) from error
    if not result.get("found"):
        raise HTTPException(status_code=404, detail="Không tìm thấy sản phẩm.")
    return SyncProductResult(**result)


@router.post("/sync-all", response_model=SyncAllResult)
async def sync_published(session: AsyncSession = Depends(get_session)) -> SyncAllResult:
    return SyncAllResult(**await sync_all(session))
