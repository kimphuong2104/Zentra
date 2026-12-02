"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listBrands, listCategories, listProducts, money } from "@/features/products/api";
import { formatVnd } from "@/lib/format";
import type { Brand, Category, ProductCard } from "@/lib/types";
import { AiAssistant, Footer, HomeHeader, UtilityBar } from "@/components/store/chrome";
import { ProductImage, SkeletonGrid } from "@/components/store/feedback";
import { useCart } from "@/features/cart/cart-store";
import { Icon, primaryBtn } from "@/components/store/ui";

const USE_CASES = [
  { icon: "code", tone: "bg-primary text-on-primary", title: "Lập trình & Đồ họa", text: "RAM từ 24GB, màn chuẩn màu, chip dòng Pro.", query: "M4" },
  { icon: "sports_esports", tone: "bg-accent text-on-accent", title: "Gaming Hiệu năng cao", text: "GPU rời, màn tần số cao, tản nhiệt buồng hơi.", query: "RTX" },
  { icon: "work", tone: "bg-secondary text-on-secondary", title: "Văn phòng mỏng nhẹ", text: "Pin dài, sạc nhanh Type-C, trọng lượng thấp.", query: "Carbon" },
  { icon: "photo_camera", tone: "bg-primary text-on-primary", title: "Chụp ảnh & Sáng tạo", text: "Camera cao cấp và màn hình OLED.", query: "Ultra" },
];

const CATEGORY_ICON: Record<string, string> = {
  laptop: "laptop_mac",
  "dien-thoai": "smartphone",
  tablet: "tablet_mac",
  "phu-kien": "headphones",
};

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function discount(product: ProductCard) {
  if (!product.compareAtPrice || !product.priceFrom || product.compareAtPrice <= product.priceFrom) return null;
  return `-${Math.round((1 - product.priceFrom / product.compareAtPrice) * 100)}%`;
}

export function HomePage() {
  const { addCompare } = useCart();
  const [brand, setBrand] = useState("all");
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<ProductCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [remaining, setRemaining] = useState(2 * 3600 + 45 * 60 + 18);

  useEffect(() => {
    const timer = window.setInterval(() => setRemaining((value) => (value > 0 ? value - 1 : 0)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([listProducts({ limit: 12, sort: "newest" }), listBrands(), listCategories()])
      .then(([list, brandRows, categoryRows]) => {
        if (!active) return;
        setProducts(list.data);
        setBrands(brandRows);
        setCategories(categoryRows);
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
  }, []);

  const featured = products.filter((item) => brand === "all" || item.brand.slug === brand);
  const flash = products.filter((item) => item.compareAtPrice && item.priceFrom && item.compareAtPrice > item.priceFrom).slice(0, 4);
  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;

  return (
    <div className="min-h-screen flex flex-col bg-background pb-24">
      <UtilityBar />
      <HomeHeader />
      <main className="flex-1">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-section">
          <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-12 flex flex-col gap-5">
              <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-accent-container text-on-accent-container">
                <Icon name="bolt" className="text-[16px]" />
                <span className="font-label text-label-md">FLAGSHIP CHÍNH HÃNG • TRẢ GÓP 0%</span>
              </div>
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-foreground text-balance">Laptop, điện thoại và tablet sẵn hàng theo cấu hình</h1>
              <p className="font-body text-body-lg text-muted-foreground max-w-prose text-pretty">
                Giá, tồn kho và biến thể RAM/SSD/màu lấy trực tiếp từ kho. Bảo hành gắn với IMEI hoặc số serial của từng máy.
              </p>
              <Link href="/products" className={`inline-flex items-center gap-2 self-start px-6 py-3 rounded-md font-label text-label-lg ${primaryBtn}`}>
                Xem danh sách máy <Icon name="arrow_forward" className="text-[20px]" />
              </Link>
            </div>
            <div className="lg:col-span-5 bg-surface-container-low h-full min-h-64 flex items-center justify-center">
              <Icon name="devices" className="text-[96px] text-primary" />
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-section">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((category) => (
              <Link key={category.id} href={`/products?category=${category.slug}`} className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 hover:bg-surface-container-low transition-colors duration-card-hover cursor-pointer">
                <div className="w-12 h-12 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <Icon name={CATEGORY_ICON[category.slug] ?? "devices"} className="text-[26px]" />
                </div>
                <h2 className="font-title text-title-lg text-foreground">{category.name}</h2>
              </Link>
            ))}
          </div>
        </section>

        {flash.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-section">
            <div className="bg-card border border-border rounded-xl p-6 lg:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-headline text-headline-lg text-foreground">Máy đang giảm giá</h2>
                  <p className="font-body text-body-md text-muted-foreground">Giá so sánh lấy từ biến thể rẻ nhất</p>
                </div>
                <div className="flex items-center gap-2 tabular-nums" aria-live="polite">
                  {[pad(hours), pad(minutes), pad(seconds)].map((part, index) => (
                    <span key={part + index} className="contents">
                      {index > 0 && <span className="font-headline text-headline-sm">:</span>}
                      <span className="px-3 py-1.5 rounded-md bg-accent text-on-accent font-headline text-headline-sm">{part}</span>
                    </span>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {flash.map((item) => (
                  <article key={item.id} className="bg-surface-container-low border border-border rounded-lg p-4 flex flex-col gap-3">
                    <div className="relative">
                      <ProductImage src={item.image?.url} alt={item.name} className="w-full h-44 object-cover rounded-md" />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-accent text-on-accent font-label text-label-sm">{discount(item)}</span>
                    </div>
                    <h3 className="font-title text-title-md text-foreground">{item.name}</h3>
                    <div className="flex items-baseline gap-2">
                      <span className="font-headline text-headline-sm text-on-accent-container tabular-nums">{formatVnd(money(item.priceFrom))}</span>
                      <span className="font-body text-body-sm text-muted-foreground line-through tabular-nums">{formatVnd(money(item.compareAtPrice))}</span>
                    </div>
                    <Link href={`/products/${item.slug}`} className={`text-center py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
                      Xem giá
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-section">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {USE_CASES.map((item) => (
              <Link key={item.title} href={`/products?q=${encodeURIComponent(item.query)}`} className="bg-card border border-border rounded-lg p-6 flex flex-col gap-3 hover:bg-primary-container cursor-pointer">
                <div className={`w-11 h-11 rounded-md flex items-center justify-center ${item.tone}`}>
                  <Icon name={item.icon} className="text-[24px]" />
                </div>
                <h3 className="font-title text-title-lg text-foreground">{item.title}</h3>
                <p className="font-body text-body-md text-muted-foreground">{item.text}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-section">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="font-headline text-headline-lg text-foreground">Sản phẩm mới</h2>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setBrand("all")} className={`px-3.5 py-1.5 rounded-full font-label text-label-md cursor-pointer ${brand === "all" ? "bg-primary text-on-primary" : "bg-card border border-border"}`}>
                Tất cả
              </button>
              {brands.map((item) => (
                <button key={item.id} type="button" onClick={() => setBrand(item.slug)} className={`px-3.5 py-1.5 rounded-full font-label text-label-md cursor-pointer ${brand === item.slug ? "bg-primary text-on-primary" : "bg-card border border-border"}`}>
                  {item.name}
                </button>
              ))}
            </div>
          </div>
          {loading ? <SkeletonGrid count={4} /> : null}
          {error ? <p className="font-body text-body-md text-destructive">{error}</p> : null}
          {!loading && !error && featured.length === 0 ? <p className="font-body text-body-md text-muted-foreground">Chưa có sản phẩm cho thương hiệu này.</p> : null}
          {!loading && featured.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.slice(0, 8).map((item) => (
                <article key={item.id} className="bg-card border border-border rounded-lg p-5 flex flex-col gap-4">
                  <ProductImage src={item.image?.url} alt={item.name} className="w-full h-48 object-cover rounded-md" />
                  <h3 className="font-title text-title-lg text-foreground">{item.name}</h3>
                  <p className="font-body text-body-sm text-muted-foreground line-clamp-2">{item.description}</p>
                  <p className="font-headline text-headline-sm text-on-accent-container tabular-nums">{formatVnd(money(item.priceFrom))}</p>
                  <div className="flex gap-2">
                    <Link href={`/products/${item.slug}`} className={`flex-1 text-center py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
                      Xem chi tiết
                    </Link>
                    <Link href="/compare" aria-label={`So sánh ${item.name}`} onClick={() => addCompare(item.slug)} className="p-2 rounded-md border border-border">
                      <Icon name="compare_arrows" className="text-[18px]" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : null}
        </section>
      </main>
      <Footer />
      <AiAssistant />
    </div>
  );
}
