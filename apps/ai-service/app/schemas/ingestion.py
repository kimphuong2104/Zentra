"""Schema đồng bộ embedding."""

from pydantic import BaseModel


class SyncProductResult(BaseModel):
    productId: str
    updated: bool
    mode: str
    dimensions: int


class SyncFailure(BaseModel):
    productId: str
    error: str


class SyncAllResult(BaseModel):
    updated: int
    failed: int
    mode: str
    failures: list[SyncFailure]
