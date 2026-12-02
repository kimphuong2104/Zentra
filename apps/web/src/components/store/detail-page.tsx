"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getProduct, money } from "@/features/products/api";
import { ApiError, errorMessage } from "@/lib/api";
import { formatVnd } from "@/lib/format";
import type { ProductDetail as Product, Variant } from "@/lib/types";
import { DetailHeader } from "@/components/store/chrome";
import { ProductImage, SkeletonGrid, useToast } from "@/components/store/feedback";
import { useCart } from "@/features/cart/cart-store";
import { getAccessToken } from "@/stores/session";
import { Icon, accentBtn, primaryBtn } from "@/components/store/ui";

export function ProductDetail({ slug }: { slug: string }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { notify } = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [variant, setVariant] = useState<Variant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getProduct(slug)
      .then((item) => {
        if (!active) return;
        setProduct(item);
        setVariant(item.variants[0] ?? null);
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
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <DetailHeader name="Đang tải" />
        <main className="max-w-7xl mx-auto px-6 py-8">
          <SkeletonGrid count={2} />
        </main>
      </div>
    );
  }

  if (error || !product || !variant) {
    return (
      <div className="min-h-screen bg-background">
        <DetailHeader name="Không tìm thấy" />
        <main className="max-w-7xl mx-auto px-6 py-16">
          <p className="font-body text-body-lg text-muted-foreground">{error || "Không tìm thấy thiết bị này."}</p>
          <Link href="/products" className={`inline-flex mt-4 px-4 py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
            Về danh sách
          </Link>
        </main>
      </div>
    );
  }

  const specs = Object.entries(product.baseSpecs ?? {});
  const outOfStock = variant.stock === 0;

  async function add() {
    if (!variant) return;
    if (!getAccessToken()) {
      router.push(`/login?next=${encodeURIComponent(`/products/${slug}`)}`);
      return;
    }
    setPending(true);
    try {
      await addItem(variant.id, 1);
      notify("Đã thêm vào giỏ hàng");
    } catch (reason) {
      notify(errorMessage(reason instanceof ApiError ? reason : reason));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <DetailHeader name={product.name} />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-10">
        <section className="bg-card border border-border rounded-xl p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6">
            <ProductImage src={product.images[0]?.url ?? product.image?.url} alt={product.name} className="w-full h-72 sm:h-96 object-cover rounded-lg" />
          </div>
          <div className="lg:col-span-6 flex flex-col gap-4">
            <p className="font-label text-label-md text-muted-foreground">{product.brand.name} • {product.category.name}</p>
            <h1 className="font-headline text-headline-lg text-foreground">{product.name}</h1>
            <p className="font-body text-body-md text-muted-foreground">{product.description}</p>
            <div className="flex items-baseline gap-3">
              <span className="font-headline text-headline-lg text-on-accent-container tabular-nums">{formatVnd(variant.price)}</span>
              {variant.compareAtPrice ? <span className="font-body text-body-md text-muted-foreground line-through tabular-nums">{formatVnd(variant.compareAtPrice)}</span> : null}
            </div>
            <p className="font-label text-label-md text-foreground tabular-nums">SKU {variant.sku} • {variant.stock > 0 ? `Còn ${variant.stock} máy` : "Hết hàng"}</p>
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md">Cấu hình</span>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((item) => (
                  <button key={item.id} type="button" onClick={() => setVariant(item)} className={`px-3 py-2 rounded-md border font-label text-label-sm cursor-pointer ${item.id === variant.id ? "bg-primary text-on-primary border-primary" : "bg-card border-border"}`}>
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
            <button type="button" disabled={outOfStock || pending} onClick={() => void add()} className={`px-5 py-3 rounded-md font-label text-label-lg disabled:opacity-50 disabled:cursor-not-allowed ${accentBtn}`}>
              {outOfStock ? "Hết hàng" : pending ? "Đang thêm..." : "Thêm vào giỏ"}
            </button>
          </div>
        </section>
        <section className="bg-card border border-border rounded-xl p-6">
          <h2 className="font-headline text-headline-md mb-4">Thông số</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {specs.map(([label, value]) => (
              <div key={label} className="rounded-md bg-surface-container-low border border-border p-3">
                <dt className="font-label text-label-sm text-muted-foreground uppercase">{label}</dt>
                <dd className="font-body text-body-md text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="bg-card border border-border rounded-xl p-6 flex flex-col gap-4">
          <h2 className="font-headline text-headline-md">Đánh giá • {Number(product.ratingAvg).toFixed(1)} ({product.reviewCount})</h2>
          {product.reviews.length === 0 ? <p className="font-body text-body-md text-muted-foreground">Chưa có đánh giá đã xác minh mua hàng.</p> : null}
          {product.reviews.map((review) => (
            <article key={review.id} className="border-t border-border pt-4">
              <p className="font-label text-label-md">{review.user.fullName} • {review.rating}/5</p>
              <p className="font-body text-body-md text-foreground mt-1">{review.comment}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
