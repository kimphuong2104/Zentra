"""Tìm kiếm lai: cosine pgvector + pg_trgm/từ khóa, trộn bằng RRF."""

import re
from dataclasses import dataclass, field

from sqlalchemy import String, bindparam, text
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.llm import EmbeddingError, embed_texts, vector_literal
from app.services.embedding import _as_dict, _as_list, highlight_specs, variant_highlights

RRF_K = 60
CANDIDATES = 40
STOPWORDS = {
    "va",
    "và",
    "cho",
    "cua",
    "của",
    "voi",
    "với",
    "la",
    "là",
    "mot",
    "một",
    "toi",
    "tôi",
    "minh",
    "mình",
    "can",
    "cần",
    "tim",
    "tìm",
    "muon",
    "muốn",
    "nào",
    "nao",
    "gì",
    "gi",
    "trong",
    "tầm",
    "tam",
    "dưới",
    "duoi",
    "trên",
    "tren",
    "khoảng",
    "khoang",
    "và",
    "hoặc",
    "hoac",
    "the",
    "thế",
    "này",
    "nay",
    "đó",
    "do",
}

_FILTER = """
p."isPublished" = true
AND (:category_type = '' OR c.type::text = :category_type)
AND (:category_slug = '' OR c.slug = :category_slug)
AND (:brand_slug = '' OR b.slug = :brand_slug)
AND (:min_price < 0 OR EXISTS (
  SELECT 1 FROM "ProductVariant" price_min
  WHERE price_min."productId" = p.id AND price_min.price >= :min_price
))
AND (:max_price < 0 OR EXISTS (
  SELECT 1 FROM "ProductVariant" price_max
  WHERE price_max."productId" = p.id AND price_max.price <= :max_price
))
AND (:in_stock = false OR EXISTS (
  SELECT 1 FROM "ProductVariant" stocked
  WHERE stocked."productId" = p.id AND stocked.stock > 0
))
"""


@dataclass
class ProductMatch:
    id: str
    slug: str
    name: str
    description: str
    brand: str
    brand_slug: str
    category: str
    category_type: str
    price_from: int | None
    stock: int
    image: str | None
    score: float
    base_specs: dict = field(default_factory=dict)
    highlights: list[str] = field(default_factory=list)


def _like(value: str) -> str:
    escaped = value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return f"%{escaped}%"


def _tokens(query: str) -> list[str]:
    found: list[str] = []
    for token in re.findall(r"\w+", query.lower(), flags=re.UNICODE):
        if len(token) < 2 or token in STOPWORDS or token in found:
            continue
        found.append(token)
        if len(found) == 6:
            break
    return found


def _rrf(rankings: list[list[str]]) -> list[tuple[str, float]]:
    scores: dict[str, float] = {}
    for ranking in rankings:
        for rank, product_id in enumerate(ranking, start=1):
            scores[product_id] = scores.get(product_id, 0.0) + 1.0 / (RRF_K + rank)
    return sorted(scores.items(), key=lambda item: item[1], reverse=True)


def _filters(query: dict) -> dict:
    category_type = (query.get("category_type") or "").strip().upper()
    return {
        "category_type": category_type,
        "category_slug": (query.get("category_slug") or "").strip(),
        "brand_slug": (query.get("brand_slug") or "").strip(),
        "min_price": query["min_price"] if query.get("min_price") is not None else -1,
        "max_price": query["max_price"] if query.get("max_price") is not None else -1,
        "in_stock": bool(query.get("in_stock")),
    }


async def _semantic_ids(session: AsyncSession, vector: str, filters: dict) -> list[str]:
    statement = text(
        f"""
        SELECT p.id
        FROM "Product" p
        JOIN "Brand" b ON b.id = p."brandId"
        JOIN "Category" c ON c.id = p."categoryId"
        WHERE {_FILTER}
          AND p.embedding IS NOT NULL
        ORDER BY p.embedding <=> CAST(:vector AS vector)
        LIMIT :limit
        """
    )
    result = await session.execute(statement, {**filters, "vector": vector, "limit": CANDIDATES})
    return [row[0] for row in result]


async def _lexical_ids(session: AsyncSession, query: str, filters: dict) -> list[str]:
    tokens = _tokens(query)
    token_hits = " + ".join(f"(CASE WHEN blob ILIKE :t{index} ESCAPE '\\' THEN 1 ELSE 0 END)" for index in range(len(tokens))) or "0"
    statement = text(
        f"""
        WITH catalog AS (
          SELECT p.id,
                 p.name,
                 b.name AS brand,
                 lower(
                   p.name || ' ' || COALESCE(p.description, '') || ' ' || b.name || ' ' || b.slug || ' ' ||
                   COALESCE(p."baseSpecs"::text, '') || ' ' ||
                   COALESCE((
                     SELECT string_agg(v.sku || ' ' || v.name, ' ')
                     FROM "ProductVariant" v
                     WHERE v."productId" = p.id
                   ), '')
                 ) AS blob
          FROM "Product" p
          JOIN "Brand" b ON b.id = p."brandId"
          JOIN "Category" c ON c.id = p."categoryId"
          WHERE {_FILTER}
        )
        SELECT id,
               (CASE WHEN blob ILIKE :phrase ESCAPE '\\' THEN 1 ELSE 0 END) + ({token_hits}) AS hits
        FROM catalog
        WHERE blob ILIKE :phrase ESCAPE '\\'
           OR ({token_hits}) >= :min_hits
           OR similarity(lower(name), lower(:q)) > 0.45
           OR similarity(lower(brand), lower(:q)) > 0.55
        ORDER BY hits DESC,
                 (SELECT COALESCE(MAX(v.price), 0) FROM "ProductVariant" v WHERE v."productId" = catalog.id) DESC
        LIMIT :limit
        """
    )
    params = {
        **filters,
        "q": query,
        "phrase": _like(query),
        "token_count": max(len(tokens), 1),
        "min_hits": max(1, (len(tokens) + 1) // 2),
        "limit": CANDIDATES,
    }
    for index, token in enumerate(tokens):
        params[f"t{index}"] = _like(token)
    result = await session.execute(statement, params)
    rows = list(result)
    if not rows:
        return []
    best = max(int(row.hits) for row in rows)
    floor = best if len(tokens) >= 3 else max(best - 1, 1)
    return [row.id for row in rows if int(row.hits) >= floor]


async def _hydrate(session: AsyncSession, ids: list[str], scores: dict[str, float]) -> list[ProductMatch]:
    if not ids:
        return []
    statement = text(
        """
        SELECT p.id, p.slug, p.name, p.description, p."baseSpecs" AS base_specs,
               b.name AS brand, b.slug AS brand_slug,
               c.name AS category, c.type::text AS category_type,
               (SELECT MIN(v.price) FROM "ProductVariant" v WHERE v."productId" = p.id) AS price_from,
               (SELECT COALESCE(SUM(v.stock), 0) FROM "ProductVariant" v WHERE v."productId" = p.id) AS stock,
               (SELECT i.url FROM "ProductImage" i WHERE i."productId" = p.id ORDER BY i."sortOrder" ASC, i.id ASC LIMIT 1) AS image,
               (SELECT json_agg(v.attributes) FROM "ProductVariant" v WHERE v."productId" = p.id) AS variant_attributes
        FROM "Product" p
        JOIN "Brand" b ON b.id = p."brandId"
        JOIN "Category" c ON c.id = p."categoryId"
        WHERE p.id = ANY(:ids)
        """
    ).bindparams(bindparam("ids", type_=ARRAY(String)))
    result = await session.execute(statement, {"ids": ids})
    matches: list[ProductMatch] = []
    for row in result:
        data = row._mapping
        specs = _as_dict(data["base_specs"])
        highlights = highlight_specs(specs, limit=4)
        extras = [line for line in variant_highlights(_as_list(data["variant_attributes"])) if line not in highlights]
        if extras:
            cpu_index = next((index for index, line in enumerate(highlights) if line.startswith("CPU:")), -1)
            insert_at = cpu_index + 1 if cpu_index >= 0 else 0
            highlights[insert_at:insert_at] = extras
        highlights = highlights[:4]
        description = " ".join((data["description"] or "").split())
        if len(description) > 220:
            description = description[:217].rsplit(" ", 1)[0] + "…"
        matches.append(
            ProductMatch(
                id=data["id"],
                slug=data["slug"],
                name=data["name"],
                description=description,
                brand=data["brand"],
                brand_slug=data["brand_slug"],
                category=data["category"],
                category_type=data["category_type"],
                price_from=int(data["price_from"]) if data["price_from"] is not None else None,
                stock=int(data["stock"] or 0),
                image=data["image"],
                score=round(scores.get(data["id"], 0.0), 6),
                base_specs=specs,
                highlights=highlights,
            )
        )
    order = {product_id: index for index, product_id in enumerate(ids)}
    matches.sort(key=lambda item: order.get(item.id, len(order)))
    return matches


async def hybrid_search(session: AsyncSession, query: str, **filters: object) -> tuple[list[ProductMatch], int, str]:
    bound = _filters(filters)
    semantic: list[str] = []
    try:
        vectors = await embed_texts([query])
        semantic = await _semantic_ids(session, vector_literal(vectors[0]), bound)
    except EmbeddingError:
        semantic = []
    lexical = await _lexical_ids(session, query.strip(), bound)
    if settings.embedding_mode == "mock" and lexical:
        # Local hash vectors are not semantic. Keyword order stays authoritative
        # until a real embedding model is configured.
        fused = [(product_id, 1.0 / (RRF_K + rank)) for rank, product_id in enumerate(lexical, start=1)]
    else:
        fused = _rrf([ranking for ranking in (semantic, lexical) if ranking])
    total = len(fused)
    page = max(int(filters.get("page") or 1), 1)
    limit = min(max(int(filters.get("limit") or 12), 1), 50)
    start = (page - 1) * limit
    window = fused[start : start + limit]
    scores = {product_id: score for product_id, score in window}
    matches = await _hydrate(session, [product_id for product_id, _score in window], scores)
    return matches, total, settings.embedding_mode
