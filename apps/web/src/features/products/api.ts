import { api } from "@/lib/api";
import type { Brand, Category, ProductDetail, ProductList, ProductUnit } from "@/lib/types";

export type ProductQuery = {
  page?: number;
  limit?: number;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  q?: string;
  cpu?: string;
  ram?: number;
  sort?: "newest" | "price_asc" | "price_desc" | "bestseller";
};

export function toQuery(params: ProductQuery) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}

export function listProducts(params: ProductQuery, manage = false) {
  return api<ProductList>(`${manage ? "/products/manage" : "/products"}${toQuery(params)}`);
}

export function getProduct(slug: string) {
  return api<ProductDetail>(`/products/${slug}`, { auth: false });
}

export function listCategories() {
  return api<Category[]>("/products/categories", { auth: false });
}

export function listBrands() {
  return api<Brand[]>("/products/brands", { auth: false });
}

export function listUnits(variantId: string) {
  return api<ProductUnit[]>(`/products/variants/${variantId}/units`);
}

export function money(value: string | number | null | undefined) {
  return Number(value ?? 0);
}
