import type { Category, ProductCard } from "@/lib/types";

const AI_BASE = (process.env.NEXT_PUBLIC_AI_SERVICE_URL ?? "http://localhost:8000").replace(/\/$/, "");

export type RecommendedProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  priceFrom: number | null;
  highlightSpecs: string[];
  reason: string;
};

export type ChatReply = {
  answer: string;
  recommended_products: RecommendedProduct[];
  intent: string;
  mode: "llm" | "mock";
};

type SearchHit = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  brandSlug: string;
  category: string;
  categoryType: Category["type"];
  priceFrom: number | null;
  stock: number;
  image: string | null;
  description: string;
};

type SearchPayload = {
  data: SearchHit[];
  meta: { page: number; limit: number; total: number };
};

export type AiSearchQuery = {
  query: string;
  categoryType?: string;
  categorySlug?: string;
  brandSlug?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
};

async function aiFetch<T>(path: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${AI_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Không kết nối được dịch vụ AI. Hãy chạy ai-service ở cổng 8000.");
  }
  if (!response.ok) {
    let detail = "Dịch vụ AI trả về lỗi.";
    try {
      const payload = (await response.json()) as { detail?: string };
      if (typeof payload.detail === "string") detail = payload.detail;
    } catch {
      detail = response.statusText || detail;
    }
    throw new Error(detail);
  }
  return response.json() as Promise<T>;
}

function toCard(hit: SearchHit): ProductCard {
  return {
    id: hit.id,
    name: hit.name,
    slug: hit.slug,
    description: hit.description,
    baseSpecs: {},
    ratingAvg: 0,
    reviewCount: 0,
    soldCount: 0,
    isPublished: true,
    brand: { id: hit.brandSlug, name: hit.brand, slug: hit.brandSlug },
    category: { id: hit.category, name: hit.category, slug: hit.category, type: hit.categoryType },
    image: hit.image ? { url: hit.image, alt: hit.name } : null,
    priceFrom: hit.priceFrom,
    compareAtPrice: null,
    stock: hit.stock,
    variants: [],
  };
}

export async function searchProducts(query: AiSearchQuery) {
  const payload = await aiFetch<SearchPayload>("/api/v1/search", {
    query: query.query,
    categoryType: query.categoryType || undefined,
    categorySlug: query.categorySlug || undefined,
    brandSlug: query.brandSlug || undefined,
    minPrice: query.minPrice,
    maxPrice: query.maxPrice,
    page: query.page ?? 1,
    limit: query.limit ?? 12,
  });
  return { data: payload.data.map(toCard), meta: payload.meta };
}

export function askAssistant(message: string, history: { role: "user" | "assistant"; content: string }[]) {
  return aiFetch<ChatReply>("/api/v1/chat", { message, history });
}
