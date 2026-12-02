"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getProduct, money } from "@/features/products/api";
import { formatVnd } from "@/lib/format";
import type { ProductDetail } from "@/lib/types";
import { CompareHeader } from "@/components/store/chrome";
import { ProductImage } from "@/components/store/feedback";
import { useCart } from "@/features/cart/cart-store";
import { primaryBtn } from "@/components/store/ui";

export function ComparePage() {
  const { compareIds } = useCart();
  const [products, setProducts] = useState<ProductDetail[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!compareIds.length) {
      setProducts([]);
      return;
    }
    let active = true;
    setLoading(true);
    Promise.all(compareIds.map((slug) => getProduct(slug)))
      .then((rows) => {
        if (active) {
          setProducts(rows);
          setError("");
        }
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
  }, [compareIds]);

  const specKeys = Array.from(new Set(products.flatMap((product) => Object.keys(product.baseSpecs ?? {}))));

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <CompareHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {loading ? <p className="font-body text-body-md text-muted-foreground">Đang tải cấu hình...</p> : null}
        {error ? <p className="font-body text-body-md text-destructive">{error}</p> : null}
        {!loading && products.length === 0 ? (
          <p className="font-body text-body-md text-muted-foreground">Chưa chọn máy để so sánh. Hãy bấm So sánh trên danh sách sản phẩm.</p>
        ) : null}
        {products.length > 0 ? (
          <div className="overflow-x-auto bg-card border border-border rounded-xl">
            <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr>
                  <th className="p-4 font-label text-label-md text-muted-foreground">Thông số</th>
                  {products.map((product) => (
                    <th key={product.id} className="p-4 align-top">
                      <ProductImage src={product.image?.url} alt={product.name} className="w-full h-32 object-cover rounded-md mb-2" />
                      <Link href={`/products/${product.slug}`} className="font-title text-title-md text-foreground">
                        {product.name}
                      </Link>
                      <p className="font-headline text-headline-sm tabular-nums text-on-accent-container">{formatVnd(money(product.priceFrom))}</p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {specKeys.map((key) => (
                  <tr key={key} className="border-t border-border">
                    <td className="p-4 font-label text-label-sm uppercase text-muted-foreground">{key}</td>
                    {products.map((product) => (
                      <td key={product.id} className="p-4 font-body text-body-sm">{product.baseSpecs?.[key] ?? "—"}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        <Link href="/products" className={`inline-flex mt-6 px-4 py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
          Về danh sách
        </Link>
      </main>
    </div>
  );
}
