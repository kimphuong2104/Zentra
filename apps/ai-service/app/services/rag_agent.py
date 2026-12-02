"""Tư vấn thiết bị bằng dữ liệu đang bán và, khi có key, mô hình chat."""

import re

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.llm import generate_json
from app.services.embedding import format_vnd
from app.services.hybrid_search import ProductMatch, hybrid_search

INTENTS = (
    ("compare", ("so sánh", "so sanh", " vs ", "khác nhau", "khac nhau")),
    ("gaming", ("gaming", "chơi game", "choi game", "rtx", "fps")),
    ("dev", ("lập trình", "lap trinh", "code", "developer", "dev")),
    ("office", ("văn phòng", "van phong", "học tập", "hoc tap", "sinh viên", "sinh vien")),
    ("photo", ("chụp", "chup", "camera", "nhiếp ảnh", "nhiep anh", "quay phim")),
    ("config", ("ram", "ssd", "nâng cấp", "nang cap", "cấu hình", "cau hinh")),
)

SYSTEM = """Bạn là tư vấn viên thiết bị tại cửa hàng Smart Devices.
Chỉ dùng sản phẩm trong danh sách được cung cấp. Không bịa giá, tồn kho hay thông số.
Trả về JSON đúng dạng:
{"answer": "tiếng Việt, rõ ưu điểm và nhược điểm, 4-8 câu", "product_ids": ["id"], "reasons": {"id": "một câu vì sao hợp"}}
Khi so sánh, nêu điểm mạnh và điểm yếu của từng máy. Khi được hỏi RAM/SSD, gợi ý mức phù hợp nhu cầu.
product_ids chỉ lấy từ danh sách, tối đa 3."""


def detect_intent(message: str) -> str:
    lowered = f" {message.lower()} "
    for name, words in INTENTS:
        if any(word in lowered for word in words):
            return name
    return "browse"


def _retrieval_query(message: str, intent: str) -> str:
    extra = {
        "gaming": "laptop gaming GPU",
        "dev": "laptop RAM lập trình",
        "office": "máy văn phòng pin nhẹ",
        "photo": "camera chụp ảnh",
        "config": "RAM SSD",
    }.get(intent, "")
    return f"{message} {extra}".strip()


def _context(products: list[ProductMatch]) -> str:
    blocks = []
    for product in products:
        variants = ", ".join(product.highlights) or "chưa có thông số nổi bật"
        blocks.append(
            f"- id={product.id} | {product.name} | {product.brand} | {product.category} | "
            f"giá từ {format_vnd(product.price_from)} | tồn kho {product.stock} | "
            f"slug={product.slug} | thông số: {variants} | mô tả: {product.description}"
        )
    return "\n".join(blocks)


def _advice(intent: str) -> str:
    if intent == "gaming":
        return "Máy chơi game nên ưu tiên GPU rời và màn hình có tần số quét cao; RAM 16GB là mức dễ dùng, 32GB dư hơn cho stream."
    if intent == "dev":
        return "Lập trình nên chọn RAM từ 16GB, SSD từ 512GB. Máy nhiều nhân và pin lâu sẽ đỡ nhiệt khi mở nhiều trình duyệt và container."
    if intent == "office":
        return "Văn phòng và học tập hợp máy nhẹ, pin dài, RAM 16GB. Không cần GPU rời nếu không dựng hình."
    if intent == "photo":
        return "Ưu tiên cảm biến và zoom quang học nếu là điện thoại; với tablet, màn hình sáng và bút cảm ứng quan trọng hơn sức mạnh GPU."
    if intent == "config":
        return "RAM 16GB đủ cho học và văn phòng, 32GB thoải mái cho code hoặc đồ họa. SSD 512GB là mức cân bằng; 1TB khi giữ nhiều video."
    return "Mình xếp các máy đang còn hàng theo độ khớp với câu hỏi."


def mock_answer(intent: str, products: list[ProductMatch]) -> str:
    if not products:
        return (
            "Mình chưa thấy sản phẩm đang còn hàng khớp câu hỏi. "
            "Bạn có thể nói rõ ngân sách hoặc tên máy, ví dụ MacBook Air M3, Galaxy S24 Ultra hoặc RTX 4060."
        )
    if intent == "compare" and len(products) >= 2:
        left, right = products[0], products[1]
        left_specs = ", ".join(left.highlights) or "thông số đang cập nhật"
        right_specs = ", ".join(right.highlights) or "thông số đang cập nhật"
        return (
            f"So sánh {left.name} và {right.name} dựa trên hàng đang bán.\n"
            f"{left.name} ({left.brand}) từ {format_vnd(left.price_from)}. Điểm đáng xem: {left_specs}. "
            f"Tồn kho {left.stock}.\n"
            f"{right.name} ({right.brand}) từ {format_vnd(right.price_from)}. Điểm đáng xem: {right_specs}. "
            f"Tồn kho {right.stock}.\n"
            "Ưu điểm của mẫu đứng trước là khớp trực tiếp với từ khóa bạn đưa. "
            "Nhược điểm cần đối chiếu thêm là trải nghiệm thực tế và thời lượng pin, vì mình chỉ dùng thông số trong kho."
        )
    lines = ["Các máy còn hàng khớp nhu cầu:"]
    for product in products[:3]:
        specs = ", ".join(product.highlights) or "xem chi tiết cấu hình trên trang sản phẩm"
        lines.append(f"- {product.name} ({product.brand}) từ {format_vnd(product.price_from)}: {specs}.")
    lines.append(_advice(intent))
    return "\n".join(lines)


def _cards(products: list[ProductMatch], reasons: dict | None) -> list[dict]:
    cards = []
    for product in products[:3]:
        reason = ""
        if isinstance(reasons, dict):
            reason = str(reasons.get(product.id) or "")
        cards.append(
            {
                "id": product.id,
                "slug": product.slug,
                "name": product.name,
                "brand": product.brand,
                "priceFrom": product.price_from,
                "highlightSpecs": product.highlights,
                "reason": reason or "Đang còn hàng và khớp nội dung bạn hỏi.",
            }
        )
    return cards


async def _compare_products(session: AsyncSession, message: str) -> list[ProductMatch]:
    cleaned = re.sub(r"so sánh|so sanh|giữa|giua", " ", message, flags=re.IGNORECASE)
    parts = [part.strip(" ?.,") for part in re.split(r"\bvs\b|\bvà\b|\bva\b|\bvới\b|\bvoi\b", cleaned, flags=re.IGNORECASE)]
    parts = [part for part in parts if part]
    found: list[ProductMatch] = []
    seen: set[str] = set()
    for part in parts[:3]:
        rows, _total, _mode = await hybrid_search(session, part, in_stock=True, limit=1, page=1)
        for row in rows:
            if row.id not in seen:
                seen.add(row.id)
                found.append(row)
    return found


async def advise(session: AsyncSession, message: str, history: list[dict]) -> dict:
    intent = detect_intent(message)
    matches = await _compare_products(session, message) if intent == "compare" else []
    if len(matches) < 2:
        matches, _total, _mode = await hybrid_search(
            session,
            _retrieval_query(message, intent),
            in_stock=True,
            limit=8,
            page=1,
        )
    if not matches:
        matches, _total, _mode = await hybrid_search(session, message, in_stock=False, limit=6, page=1)
    transcript = []
    for turn in history[-6:]:
        role = "Khách" if turn.get("role") == "user" else "Tư vấn"
        transcript.append(f"{role}: {str(turn.get('content', ''))[:500]}")
    prompt = (
        f"Ý định: {intent}\n"
        f"Hội thoại:\n" + ("\n".join(transcript) or "(chưa có)") + "\n"
        f"Câu hỏi mới: {message}\n"
        f"Sản phẩm:\n{_context(matches) or '(không có)'}"
    )
    generated = await generate_json(SYSTEM, prompt)
    allowed = {product.id: product for product in matches}
    chosen: list[ProductMatch] = []
    reasons = None
    answer = None
    mode = "mock"
    if generated:
        answer = str(generated.get("answer") or "").strip() or None
        reasons = generated.get("reasons") if isinstance(generated.get("reasons"), dict) else {}
        for product_id in generated.get("product_ids") or []:
            product = allowed.get(str(product_id))
            if product and product not in chosen:
                chosen.append(product)
        if answer and chosen:
            mode = "llm"
    if not chosen:
        chosen = matches[:3]
    if not answer:
        answer = mock_answer(intent, chosen)
        mode = "mock"
    return {
        "answer": answer,
        "recommended_products": _cards(chosen, reasons if mode == "llm" else None),
        "intent": intent,
        "mode": mode,
    }


async def summarize_reviews(session: AsyncSession, product_id: str) -> dict | None:
    product = await session.execute(
        text('SELECT id, name FROM "Product" WHERE id = :product_id'),
        {"product_id": product_id},
    )
    row = product.first()
    if row is None:
        return None
    reviews = await session.execute(
        text(
            """
            SELECT rating, comment
            FROM "Review"
            WHERE "productId" = :product_id
            ORDER BY "createdAt" DESC
            LIMIT 40
            """
        ),
        {"product_id": product_id},
    )
    items = [{"rating": int(item.rating), "comment": item.comment} for item in reviews]
    if not items:
        return {
            "productId": row.id,
            "productName": row.name,
            "reviewCount": 0,
            "pros": [],
            "cons": [],
            "summary": "Sản phẩm chưa có đánh giá đã xác minh mua hàng.",
            "mode": "mock",
        }
    generated = await generate_json(
        "Tóm tắt đánh giá thiết bị. Chỉ dùng nhận xét được đưa. Trả về JSON "
        '{"pros": ["..."], "cons": ["..."], "summary": "2 câu tiếng Việt"}. Mỗi ý một câu ngắn.',
        "\n".join(f"{item['rating']}/5: {item['comment']}" for item in items),
    )
    if generated and generated.get("summary"):
        return {
            "productId": row.id,
            "productName": row.name,
            "reviewCount": len(items),
            "pros": [str(item) for item in generated.get("pros") or []][:5],
            "cons": [str(item) for item in generated.get("cons") or []][:5],
            "summary": str(generated["summary"]),
            "mode": "llm",
        }
    pros = [item["comment"].strip() for item in items if item["rating"] >= 4 and item["comment"].strip()][:4]
    cons = [item["comment"].strip() for item in items if item["rating"] <= 3 and item["comment"].strip()][:4]
    average = sum(item["rating"] for item in items) / len(items)
    return {
        "productId": row.id,
        "productName": row.name,
        "reviewCount": len(items),
        "pros": pros,
        "cons": cons,
        "summary": f"Có {len(items)} đánh giá, điểm trung bình {average:.1f}/5.",
        "mode": "mock",
    }

