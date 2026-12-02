"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { searchProducts } from "@/features/ai/api";
import { listBrands, listCategories, listProducts, money } from "@/features/products/api";
import { formatVnd } from "@/lib/format";
import type { Brand, Category, ProductCard } from "@/lib/types";
import { AiAssistant, ProductsHeader } from "@/components/store/chrome";
import { ProductImage, SkeletonGrid } from "@/components/store/feedback";
import { useCart } from "@/features/cart/cart-store";
import { Icon, primaryBtn } from "@/components/store/ui";

const PRICES = [
  { id: "", label: "Mọi mức giá", min: "", max: "" },
  { id: "under", label: "Dưới 25 triệu", min: "", max: "24999999" },
  { id: "mid", label: "25 – 50 triệu", min: "25000000", max: "50000000" },
  { id: "over", label: "Trên 50 triệu", min: "50000001", max: "" },
];
const CPUS = ["Apple M4", "Core Ultra", "Snapdragon", "Dimensity"];
const RAMS = [16, 24, 32, 48];
const SORTS = [
  ["bestseller", "Bán chạy"],
  ["price_asc", "Giá tăng dần"],
  ["price_desc", "Giá giảm dần"],
  ["newest", "Mới nhất"],
] as const;

export function ProductsPage() {
  const params = useSearchParams();
  const router = useRouter();
  const { addCompare } = useCart();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<ProductCard[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [listView, setListView] = useState(false);

  const page = Number(params.get("page") ?? "1");
  const sort = params.get("sort") ?? "newest";
  const brand = params.get("brand") ?? "";
  const category = params.get("category") ?? "";
  const cpu = params.get("cpu") ?? "";
  const ram = params.get("ram") ?? "";
  const price = params.get("price") ?? "";
  const aiMode = params.get("ai") === "1";

  function write(next: Record<string, string>) {
    const search = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value) search.set(key, value);
      else search.delete(key);
    }
    if (!("page" in next)) search.delete("page");
    const text = search.toString();
    router.replace(text ? `/products?${text}` : "/products");
  }

  useEffect(() => {
    setQuery(params.get("q") ?? "");
  }, [params]);

  useEffect(() => {
    void Promise.all([listBrands(), listCategories()]).then(([brandRows, categoryRows]) => {
      setBrands(brandRows);
      setCategories(categoryRows);
    });
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const range = PRICES.find((item) => item.id === price);
    const minPrice = range?.min ? Number(range.min) : undefined;
    const maxPrice = range?.max ? Number(range.max) : undefined;
    const keyword = [params.get("q") ?? "", cpu, ram ? `${ram}GB RAM` : ""].map((item) => item.trim()).filter(Boolean).join(" ");
    const selectedCategory = categories.find((item) => item.slug === category);
    const request =
      aiMode && keyword
        ? searchProducts({
            query: keyword,
            categoryType: selectedCategory?.type,
            categorySlug: category || undefined,
            brandSlug: brand || undefined,
            minPrice,
            maxPrice,
            page,
            limit: 12,
          })
        : listProducts({
            page,
            limit: 12,
            q: params.get("q") || undefined,
            brand: brand || undefined,
            category: category || undefined,
            cpu: cpu || undefined,
            ram: ram ? Number(ram) : undefined,
            minPrice,
            maxPrice,
            sort: sort as "newest" | "price_asc" | "price_desc" | "bestseller",
          });
    request
      .then((result) => {
        if (!active) return;
        setProducts(result.data);
        setTotal(result.meta.total);
        setError("");
      })
      .catch((reason: Error) => {
        if (active) setError(reason.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [aiMode, brand, categories, category, cpu, page, params, price, ram, sort]);

  const pages = Math.max(1, Math.ceil(total / 12));

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <ProductsHeader
        query={query}
        onQuery={(value) => {
          const keyword = value.trim();
          setQuery(value);
          write({ q: keyword, ai: keyword ? "1" : "" });
        }}
      />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="bg-primary-container border border-border rounded-lg p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-title text-title-lg text-on-primary-container">Thiết bị đang bán{params.get("q") ? `: “${params.get("q")}”` : ""}</h1>
          <span className="px-3 py-1 rounded-full bg-card border border-border font-label text-label-md tabular-nums">{total} thiết bị</span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-3 bg-card border border-border rounded-lg p-5 flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm">Bộ lọc</h2>
              <button type="button" className="font-label text-label-sm text-on-accent-container cursor-pointer" onClick={() => router.replace("/products")}>
                Đặt lại
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md">Danh mục</span>
              {categories.map((item) => (
                <label key={item.id} className="flex items-center gap-2 font-body text-body-md cursor-pointer">
                  <input type="radio" name="category" checked={category === item.slug} onChange={() => write({ category: item.slug })} />
                  {item.name}
                </label>
              ))}
            </div>
            <div className="flex flex-col gap-2 pt-3 border-t border-border">
              <span className="font-label text-label-md">Thương hiệu</span>
              {brands.map((item) => (
                <label key={item.id} className="flex items-center gap-2 font-body text-body-md cursor-pointer">
                  <input type="radio" name="brand" checked={brand === item.slug} onChange={() => write({ brand: item.slug })} />
                  {item.name}
                </label>
              ))}
            </div>
            <div className="flex flex-col gap-2 pt-3 border-t border-border">
              <span className="font-label text-label-md">Khoảng giá</span>
              {PRICES.filter((item) => item.id).map((item) => (
                <label key={item.id} className="flex items-center gap-2 font-body text-body-md cursor-pointer">
                  <input type="radio" name="price" checked={price === item.id} onChange={() => write({ price: item.id })} />
                  {item.label}
                </label>
              ))}
            </div>
            <div className="flex flex-col gap-2 pt-3 border-t border-border">
              <span className="font-label text-label-md">Vi xử lý</span>
              <div className="flex flex-wrap gap-1.5">
                {CPUS.map((item) => (
                  <button key={item} type="button" onClick={() => write({ cpu: cpu === item ? "" : item })} className={`px-2.5 py-1 rounded font-label text-label-sm cursor-pointer ${cpu === item ? "bg-primary text-on-primary" : "bg-surface-container"}`}>
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2 pt-3 border-t border-border">
              <span className="font-label text-label-md">RAM</span>
              <div className="flex flex-wrap gap-1.5">
                {RAMS.map((item) => (
                  <button key={item} type="button" onClick={() => write({ ram: ram === String(item) ? "" : String(item) })} className={`px-2.5 py-1 rounded font-label text-label-sm cursor-pointer ${ram === String(item) ? "bg-primary text-on-primary" : "bg-surface-container"}`}>
                    {item}GB
                  </button>
                ))}
              </div>
            </div>
          </aside>
          <section className="lg:col-span-9 flex flex-col gap-5">
            <div className="bg-card border border-border rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => write({ ai: "" })} className={`px-3 py-1.5 rounded-md font-label text-label-md cursor-pointer ${aiMode ? "bg-surface-container-low border border-border" : "bg-primary text-on-primary"}`}>
                  Tìm thường
                </button>
                <button type="button" onClick={() => write({ ai: "1" })} className={`px-3 py-1.5 rounded-md font-label text-label-md cursor-pointer ${aiMode ? "bg-primary text-on-primary" : "bg-surface-container-low border border-border"}`}>
                  Tìm AI
                </button>
                {aiMode ? (
                  <span className="font-body text-body-sm text-muted-foreground">Xếp theo ngữ nghĩa, tên máy, SKU và thương hiệu.</span>
                ) : (
                  SORTS.map(([key, label]) => (
                    <button key={key} type="button" onClick={() => write({ sort: key })} className={`px-3 py-1.5 rounded-md font-label text-label-md cursor-pointer ${sort === key ? "bg-primary text-on-primary" : "bg-surface-container-low border border-border"}`}>
                      {label}
                    </button>
                  ))
                )}
              </div>
              <div className="flex gap-1">
                <button type="button" aria-label="Lưới" onClick={() => setListView(false)} className={`p-1.5 rounded cursor-pointer ${listView ? "" : "bg-primary text-on-primary"}`}>
                  <Icon name="grid_view" className="text-[20px]" />
                </button>
                <button type="button" aria-label="Danh sách" onClick={() => setListView(true)} className={`p-1.5 rounded cursor-pointer ${listView ? "bg-primary text-on-primary" : ""}`}>
                  <Icon name="view_list" className="text-[20px]" />
                </button>
              </div>
            </div>
            {loading ? <SkeletonGrid /> : null}
            {error ? <p className="bg-card border border-destructive rounded-lg p-6 font-body text-body-md text-destructive">{error}</p> : null}
            {!loading && !error && products.length === 0 ? (
              <p className="bg-card border border-border rounded-lg p-6 font-body text-body-md text-muted-foreground">Không tìm thấy sản phẩm khớp bộ lọc. Hãy đặt lại để xem toàn bộ danh mục.</p>
            ) : null}
            {!loading && products.length > 0 ? (
              <div className={`grid gap-5 ${listView ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"}`}>
                {products.map((product) => (
                  <article key={product.id} className={`bg-card border border-border rounded-lg p-5 flex gap-4 ${listView ? "flex-col sm:flex-row sm:items-center" : "flex-col"}`}>
                    <ProductImage src={product.image?.url} alt={product.name} className={`object-cover rounded-md ${listView ? "w-full sm:w-40 h-40" : "w-full h-44"}`} />
                    <div className="flex flex-col gap-2 flex-1">
                      <span className="font-label text-label-sm text-muted-foreground">{product.brand.name} • {product.category.name} • {product.reviewCount} đánh giá</span>
                      <h3 className="font-title text-title-lg text-foreground">{product.name}</h3>
                      <p className="font-body text-body-sm text-muted-foreground line-clamp-2">{product.description}</p>
                      <span className="font-headline text-headline-sm text-on-accent-container tabular-nums">{formatVnd(money(product.priceFrom))}</span>
                      <div className="flex gap-2">
                        <Link href={`/products/${product.slug}`} className={`flex-1 text-center py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
                          Xem cấu hình
                        </Link>
                        <Link href="/compare" onClick={() => addCompare(product.slug)} className="px-3 py-2 rounded-md border border-border font-label text-label-md">
                          + So sánh
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
            {pages > 1 ? (
              <div className="flex items-center justify-center gap-2">
                {Array.from({ length: pages }, (_, index) => index + 1).map((item) => (
                  <button key={item} type="button" onClick={() => write({ page: String(item) })} className={`w-9 h-9 rounded-md font-label text-label-md cursor-pointer ${page === item ? "bg-primary text-on-primary" : "bg-card border border-border"}`}>
                    {item}
                  </button>
                ))}
              </div>
            ) : null}
          </section>
        </div>
      </main>
      <AiAssistant />
    </div>
  );
}
