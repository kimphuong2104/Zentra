"""Client embedding và chat. Không có API key thì dùng vector giả lập ổn định."""

import asyncio
import hashlib
import json
import math
import re

from app.core.config import settings


class EmbeddingError(RuntimeError):
    pass


def _fit(vector: list[float]) -> list[float]:
    dimension = settings.vector_dimension
    if len(vector) > dimension:
        vector = vector[:dimension]
    elif len(vector) < dimension:
        vector = vector + [0.0] * (dimension - len(vector))
    norm = math.sqrt(sum(value * value for value in vector)) or 1.0
    return [value / norm for value in vector]


def mock_embed(text: str) -> list[float]:
    """Băm token vào 768 chiều để các cụm từ chung nhau vẫn có cosine > 0."""
    dimension = settings.vector_dimension
    vector = [0.0] * dimension
    tokens = re.findall(r"\w+", text.lower(), flags=re.UNICODE) or ["empty"]
    for token in tokens:
        digest = hashlib.sha256(token.encode("utf-8")).digest()
        for offset in range(0, 24, 2):
            index = int.from_bytes(digest[offset : offset + 2], "big") % dimension
            sign = 1.0 if digest[offset] % 2 == 0 else -1.0
            vector[index] += sign
    return _fit(vector)


def vector_literal(vector: list[float]) -> str:
    return "[" + ",".join(f"{value:.8f}" for value in vector) + "]"


async def embed_texts(texts: list[str]) -> list[list[float]]:
    if not texts:
        return []
    if not settings.has_llm:
        return [mock_embed(text) for text in texts]
    if settings.provider == "gemini":
        return await asyncio.to_thread(_gemini_embed, texts)
    return await _openai_embed(texts)


async def generate_json(system: str, user: str) -> dict | None:
    """Sinh JSON. Trả None khi chưa cấu hình key hoặc nhà cung cấp lỗi."""
    if not settings.has_llm:
        return None
    try:
        if settings.provider == "gemini":
            raw = await asyncio.to_thread(_gemini_chat, system, user)
        else:
            raw = await _openai_chat(system, user)
    except Exception:
        return None
    return _parse_json(raw)


def _parse_json(raw: str) -> dict | None:
    text = raw.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?", "", text).strip()
        text = re.sub(r"```$", "", text).strip()
    try:
        payload = json.loads(text)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", text, flags=re.DOTALL)
        if not match:
            return None
        try:
            payload = json.loads(match.group(0))
        except json.JSONDecodeError:
            return None
    return payload if isinstance(payload, dict) else None


async def _openai_embed(texts: list[str]) -> list[list[float]]:
    from openai import AsyncOpenAI

    client = AsyncOpenAI(api_key=settings.openai_api_key, timeout=40)
    model = settings.resolved_embedding_model
    kwargs: dict = {"model": model, "input": texts}
    if model.startswith("text-embedding-3"):
        kwargs["dimensions"] = settings.vector_dimension
    try:
        response = await client.embeddings.create(**kwargs)
    except Exception as error:
        raise EmbeddingError(str(error)) from error
    ordered = sorted(response.data, key=lambda item: item.index)
    return [_fit(list(item.embedding)) for item in ordered]


async def _openai_chat(system: str, user: str) -> str:
    from openai import AsyncOpenAI

    client = AsyncOpenAI(api_key=settings.openai_api_key, timeout=40)
    response = await client.chat.completions.create(
        model=settings.resolved_chat_model,
        temperature=0.3,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
    )
    return response.choices[0].message.content or ""


def _gemini_embed(texts: list[str]) -> list[list[float]]:
    from google import genai

    client = genai.Client(api_key=settings.gemini_api_key)
    try:
        response = client.models.embed_content(
            model=settings.resolved_embedding_model,
            contents=texts,
            config={"output_dimensionality": settings.vector_dimension},
        )
    except Exception as error:
        raise EmbeddingError(str(error)) from error
    return [_fit(list(item.values)) for item in response.embeddings]


def _gemini_chat(system: str, user: str) -> str:
    from google import genai

    client = genai.Client(api_key=settings.gemini_api_key)
    response = client.models.generate_content(
        model=settings.resolved_chat_model,
        contents=f"{system}\n\n{user}",
        config={"response_mime_type": "application/json", "temperature": 0.3},
    )
    return response.text or ""
