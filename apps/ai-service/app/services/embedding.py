"""Chuẩn hóa Product thành văn bản và ghi vector 768 chiều."""

import json
from typing import Any

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.llm import embed_texts, vector_literal

SPEC_LABELS = {
    "cpu": "CPU",
    "ram": "RAM",
    "gpu": "GPU",
    "display": "Màn hình",
    "screen": "Màn hình",
    "battery": "Pin",
    "storage": "Lưu trữ",
    "ssd": "SSD",
    "camera": "Camera",
}
HIGHLIGHT_KEYS = ("cpu", "ram", "gpu", "display", "screen", "battery", "storage", "ssd", "camera", "os", "weight", "warranty")
SKIP_SPEC_KEYS = {
    "source",
    "shipping",
    "dimensions",
    "returnpolicy",
    "minimumorderquantity",
    "thumbnail",
    "images",
    "meta",
    "availabilitystatus",
    "stock",
    "rating",
    "reviews",
    "tags",
    "sku",
    "title",
    "description",
    "brand",
    "category",
    "price",
    "discountpercentage",
    "id",
    "barcode",
    "qrcode",
}

_PRODUCT_SQL = text(
    """
    SELECT p.id, p.name, p.slug, p.description, p."baseSpecs" AS base_specs, p."isPublished" AS is_published,
           b.name AS brand, b.slug AS brand_slug,
           c.name AS category, c.slug AS category_slug, c.type::text AS category_type,
           COALESCE((
             SELECT json_agg(json_build_object(
               'sku', v.sku,
               'name', v.name,
               'price', v.price,
               'stock', v.stock,
               'attributes', v.attributes
             ) ORDER BY v.price)
             FROM "ProductVariant" v
             WHERE v."productId" = p.id
           ), '[]'::json) AS variants
    FROM "Product" p
    JOIN "Brand" b ON b.id = p."brandId"
    JOIN "Category" c ON c.id = p."categoryId"
    WHERE p.id = :product_id
    """
)


def _as_dict(value: Any) -> dict:
    if isinstance(value, dict):
        return value
    if isinstance(value, str):
        try:
            parsed = json.loads(value)
        except json.JSONDecodeError:
            return {}
        return parsed if isinstance(parsed, dict) else {}
    return {}


def _as_list(value: Any) -> list:
    if isinstance(value, list):
        return value
    if isinstance(value, str):
        try:
            parsed = json.loads(value)
        except json.JSONDecodeError:
            return []
        return parsed if isinstance(parsed, list) else []
    return []


def format_vnd(value: int | None) -> str:
    if value is None:
        return "chưa có giá"
    return f"{int(value):,}".replace(",", ".") + "₫"


def spec_lines(specs: Any) -> list[str]:
    data = _as_dict(specs)
    lines: list[str] = []
    for key, value in data.items():
        if value in (None, "", [], {}) or str(key) == "source":
            continue
        if isinstance(value, (dict, list)):
            rendered = json.dumps(value, ensure_ascii=False)
        else:
            rendered = str(value)
        label = SPEC_LABELS.get(str(key).lower(), str(key))
        lines.append(f"{label}: {rendered}")
    return lines


def _measure(value: Any, unit: str) -> str:
    text_value = str(value)
    if text_value.endswith(unit) or not text_value.replace(".", "", 1).isdigit():
        return text_value
    number = int(float(text_value)) if text_value.replace(".", "", 1).isdigit() else text_value
    return f"{number}{unit}"


def variant_highlights(attributes: Any) -> list[str]:
    rams: list[str] = []
    storages: list[str] = []
    for item in _as_list(attributes):
        data = _as_dict(item)
        ram = data.get("ram")
        storage = data.get("ssd", data.get("storage"))
        if ram not in (None, "") and (label := _measure(ram, "GB")) not in rams:
            rams.append(label)
        if storage not in (None, "") and (label := _measure(storage, "GB")) not in storages:
            storages.append(label)
    lines: list[str] = []
    if rams:
        lines.append("RAM: " + " / ".join(rams[:3]))
    if storages:
        lines.append("SSD: " + " / ".join(storages[:3]))
    return lines


def highlight_specs(specs: Any, limit: int = 4) -> list[str]:
    data = _as_dict(specs)
    chosen: list[str] = []
    for key in HIGHLIGHT_KEYS:
        value = data.get(key)
        if value in (None, "", [], {}) or isinstance(value, (dict, list)):
            continue
        chosen.append(f"{SPEC_LABELS.get(key, key)}: {value}")
        if len(chosen) >= limit:
            return chosen
    if chosen:
        return chosen
    for key, value in data.items():
        if str(key).lower() in SKIP_SPEC_KEYS or value in (None, "", [], {}) or isinstance(value, (dict, list)):
            continue
        chosen.append(f"{SPEC_LABELS.get(str(key).lower(), str(key))}: {value}")
        if len(chosen) >= limit:
            break
    return chosen


def _summary(description: str) -> str:
    text_value = " ".join((description or "").split())
    if len(text_value) <= 280:
        return text_value
    clipped = text_value[:277]
    if " " in clipped:
        clipped = clipped.rsplit(" ", 1)[0]
    return clipped + "…"


def build_document(product: dict) -> str:
    variants = []
    for variant in _as_list(product.get("variants")):
        if not isinstance(variant, dict):
            continue
        attributes = _as_dict(variant.get("attributes"))
        attribute_text = ", ".join(f"{key} {value}" for key, value in attributes.items())
        line = (
            f"{variant.get('name', '')} SKU {variant.get('sku', '')} "
            f"giá {format_vnd(variant.get('price'))} tồn kho {variant.get('stock', 0)}"
        )
        if attribute_text:
            line += f" ({attribute_text})"
        variants.append(line.strip())
    description = product.get("description") or ""
    parts = [
        f"Sản phẩm: {product.get('name', '')}",
        f"Slug: {product.get('slug', '')}",
        f"Thương hiệu: {product.get('brand', '')}",
        f"Danh mục: {product.get('category', '')} ({product.get('category_type', '')})",
        f"Tóm tắt: {_summary(description)}",
        f"Mô tả: {description}",
        "Thông số: " + ("; ".join(spec_lines(product.get("base_specs"))) or "chưa có"),
        "Biến thể: " + (" | ".join(variants) or "chưa có"),
    ]
    return "\n".join(parts)


def row_to_product(row: Any) -> dict:
    data = dict(row._mapping)
    data["base_specs"] = _as_dict(data.get("base_specs"))
    data["variants"] = _as_list(data.get("variants"))
    return data


async def fetch_product(session: AsyncSession, product_id: str) -> dict | None:
    result = await session.execute(_PRODUCT_SQL, {"product_id": product_id})
    row = result.first()
    if row is None:
        return None
    return row_to_product(row)


async def fetch_published_ids(session: AsyncSession) -> list[str]:
    result = await session.execute(text('SELECT id FROM "Product" WHERE "isPublished" = true ORDER BY "createdAt" DESC'))
    return [row[0] for row in result]


async def write_embedding(session: AsyncSession, product_id: str, vector: list[float]) -> None:
    await session.execute(
        text(
            """
            UPDATE "Product"
            SET embedding = CAST(:embedding AS vector), "updatedAt" = NOW()
            WHERE id = :product_id
            """
        ),
        {"embedding": vector_literal(vector), "product_id": product_id},
    )
    await session.commit()


async def sync_product(session: AsyncSession, product_id: str) -> dict:
    product = await fetch_product(session, product_id)
    if product is None:
        return {"found": False}
    vectors = await embed_texts([build_document(product)])
    await write_embedding(session, product_id, vectors[0])
    return {
        "found": True,
        "productId": product_id,
        "updated": True,
        "mode": settings.embedding_mode,
        "dimensions": len(vectors[0]),
    }


async def sync_all(session: AsyncSession) -> dict:
    ids = await fetch_published_ids(session)
    updated = 0
    failures: list[dict[str, str]] = []
    for product_id in ids:
        try:
            result = await sync_product(session, product_id)
            if result.get("updated"):
                updated += 1
        except Exception as error:
            await session.rollback()
            failures.append({"productId": product_id, "error": str(error)[:300]})
    return {
        "updated": updated,
        "failed": len(failures),
        "mode": settings.embedding_mode,
        "failures": failures[:20],
    }
