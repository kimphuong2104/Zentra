"""Điểm vào FastAPI: sức khỏe, CORS và các router /api/v1."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1 import chat, ingestion, search
from app.core.config import settings
from app.core.database import ping_database

app = FastAPI(title="Smart Devices AI Service", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(ingestion.router, prefix="/api/v1")
app.include_router(search.router, prefix="/api/v1")
app.include_router(chat.router, prefix="/api/v1")


@app.get("/health")
async def healthcheck() -> dict[str, str]:
    database = "ok" if await ping_database() else "unavailable"
    return {"status": "ok", "database": database, "llm": settings.embedding_mode}
