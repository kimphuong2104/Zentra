"""AI & Search service entrypoint.

Scaffolding only: FastAPI application plus a healthcheck.
Chat, search, and ingestion routers are not registered.
"""

from fastapi import FastAPI

app = FastAPI(title="Mobile Tech Ecommerce AI Service")


@app.get("/health")
async def healthcheck() -> dict[str, str]:
    return {"status": "ok"}
