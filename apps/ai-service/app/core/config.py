"""Đọc cấu hình từ biến môi trường. Vector 768 khớp cột Product.embedding."""

from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

_SERVICE_ROOT = Path(__file__).resolve().parents[2]
_REPO_ROOT = _SERVICE_ROOT.parents[1]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(_REPO_ROOT / ".env", _SERVICE_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str = "postgresql://postgres:postgres@localhost:5433/mobile_tech"
    llm_provider: str = "openai"
    openai_api_key: str = ""
    google_api_key: str = ""
    embedding_model: str = ""
    chat_model: str = ""
    vector_dimension: int = 768
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    @property
    def provider(self) -> str:
        return self.llm_provider.strip().lower()

    @property
    def gemini_api_key(self) -> str:
        return self.google_api_key.strip() or self.openai_api_key.strip()

    @property
    def has_llm(self) -> bool:
        if self.provider == "gemini":
            return bool(self.gemini_api_key)
        return bool(self.openai_api_key.strip())

    @property
    def embedding_mode(self) -> str:
        return "llm" if self.has_llm else "mock"

    @property
    def resolved_embedding_model(self) -> str:
        if self.embedding_model.strip():
            return self.embedding_model.strip()
        if self.provider == "gemini":
            return "gemini-embedding-001"
        return "text-embedding-3-small"

    @property
    def resolved_chat_model(self) -> str:
        if self.chat_model.strip():
            return self.chat_model.strip()
        if self.provider == "gemini":
            return "gemini-2.5-flash"
        return "gpt-4o-mini"

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
