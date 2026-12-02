"use client";

import { FormEvent, useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { formatVnd } from "@/lib/format";
import type { Brand, Category, ProductCard } from "@/lib/types";
import { listBrands, listCategories, listProducts, money } from "@/features/products/api";
import { useToast } from "@/components/store/feedback";
import { primaryBtn } from "@/components/store/ui";

type VariantDraft = { sku: string; name: string; price: string; stock: string; ram: string; ssd: string; color: string; units: string };

const emptyVariant = (): VariantDraft => ({ sku: "", name: "", price: "", stock: "0", ram: "", ssd: "", color: "", units: "" });

export function AdminProducts() {
  const { notify } = useToast();
  const [rows, setRows] = useState<ProductCard[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [specs, setSpecs] = useState({ name: "", slug: "", description: "", categoryId: "", brandId: "", cpu: "", display: "", battery: "", os: "" });
  const [variants, setVariants] = useState<VariantDraft[]>([emptyVariant()]);

  async function load() {
    setLoading(true);
    try {
      const [list, categoryRows, brandRows] = await Promise.all([
        listProducts({ limit: 48, q: query || undefined }, true),
        listCategories(),
        listBrands(),
      ]);
      setRows(list.data);
      setCategories(categoryRows);
      setBrands(brandRows);
      setSpecs((current) => ({
        ...current,
        categoryId: current.categoryId || categoryRows[0]?.id || "",
        brandId: current.brandId || brandRows[0]?.id || "",
      }));
      setError("");
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function createProduct(event: FormEvent) {
    event.preventDefault();
    try {
      const created = await api<{ id: string; variants: { id: string; sku: string }[] }>("/products", {
        method: "POST",
        body: JSON.stringify({
          name: specs.name,
          slug: specs.slug,
          description: specs.description,
          categoryId: specs.categoryId,
          brandId: specs.brandId,
          baseSpecs: { cpu: specs.cpu, display: specs.display, battery: specs.battery, os: specs.os },
          variants: variants.map((variant) => ({
            sku: variant.sku,
            name: variant.name,
            price: Number(variant.price),
            stock: variant.units.trim() ? 0 : Number(variant.stock),
            attributes: {
              ...(variant.ram ? { ram: Number(variant.ram) } : {}),
              ...(variant.ssd ? { ssd: Number(variant.ssd) } : {}),
              color: variant.color,
            },
          })),
        }),
      });
      for (const variant of variants) {
        const saved = created.variants.find((item) => item.sku === variant.sku);
        const units = variant.units.split("\n").map((line) => line.trim()).filter(Boolean);
        if (saved && units.length) {
          await api(`/products/variants/${saved.id}/units`, {
            method: "POST",
            body: JSON.stringify({
              units: units.map((value) => (value.length >= 14 && /^\d+$/.test(value) ? { imei: value } : { serialNumber: value })),
            }),
          });
        }
      }
      notify("Đã tạo sản phẩm");
      setVariants([emptyVariant()]);
      await load();
    } catch (reason) {
      notify(errorMessage(reason));
    }
  }

  async function toggle(product: ProductCard) {
    try {
      await api(`/products/${product.id}`, { method: "PATCH", body: JSON.stringify({ isPublished: !product.isPublished }) });
      await load();
    } catch (reason) {
      notify(errorMessage(reason));
    }
  }

  async function saveVariant(variantId: string, price: number, stock: number) {
    try {
      await api(`/products/variants/${variantId}`, { method: "PATCH", body: JSON.stringify({ price, stock }) });
      notify("Đã cập nhật biến thể");
      await load();
    } catch (reason) {
      notify(errorMessage(reason));
    }
  }

  return (
    <main className="flex-1 p-6 lg:p-8 flex flex-col gap-6">
      <header>
        <h1 className="font-headline text-headline-lg">Quản lý sản phẩm & biến thể</h1>
        <p className="font-body text-body-md text-muted-foreground">Tạo máy, cấu hình SKU và nhập IMEI/Serial vào kho</p>
      </header>
      <div className="flex gap-3">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm theo tên" className="flex-1 rounded-md border border-border px-3 py-2 font-body text-body-md" />
        <button type="button" onClick={() => void load()} className={`px-4 py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
          Lọc
        </button>
      </div>
      {loading ? <p className="font-body text-body-md text-muted-foreground">Đang tải sản phẩm...</p> : null}
      {error ? <p className="font-body text-body-md text-destructive">{error}</p> : null}
      <section className="bg-card border border-border rounded-xl overflow-x-auto">
        <table className="w-full text-left min-w-[760px]">
          <thead>
            <tr className="bg-surface-container-low border-b border-border font-label text-label-md text-muted-foreground">
              <th className="p-4">Sản phẩm</th>
              <th className="p-4">Danh mục</th>
              <th className="p-4">Biến thể</th>
              <th className="p-4">Giá từ</th>
              <th className="p-4">Tồn</th>
              <th className="p-4">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border font-body text-body-sm">
            {rows.length === 0 && !loading ? (
              <tr>
                <td colSpan={6} className="p-4 text-muted-foreground">Không có sản phẩm.</td>
              </tr>
            ) : null}
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="p-4">
                  <p className="font-title text-title-md">{row.name}</p>
                  {row.variants.map((variant) => (
                    <VariantEditor key={`${variant.id}-${variant.price}-${variant.stock}`} sku={variant.sku} price={variant.price} stock={variant.stock} onSave={(price, stock) => saveVariant(variant.id, price, stock)} />
                  ))}
                </td>
                <td className="p-4">{row.category.name} • {row.brand.name}</td>
                <td className="p-4 tabular-nums">{row.variants.length}</td>
                <td className="p-4 tabular-nums">{formatVnd(money(row.priceFrom))}</td>
                <td className="p-4 tabular-nums">{row.stock}</td>
                <td className="p-4">
                  <button type="button" onClick={() => void toggle(row)} className="font-label text-label-sm underline cursor-pointer">
                    {row.isPublished ? "Đang bán — Ẩn" : "Đang ẩn — Hiện"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <form onSubmit={createProduct} className="bg-card border border-border rounded-xl p-6 flex flex-col gap-3">
        <h2 className="font-headline text-headline-md">Tạo sản phẩm</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input required placeholder="Tên máy" value={specs.name} onChange={(event) => setSpecs({ ...specs, name: event.target.value })} className="rounded-md border border-border px-3 py-2" />
          <input required placeholder="slug" value={specs.slug} onChange={(event) => setSpecs({ ...specs, slug: event.target.value })} className="rounded-md border border-border px-3 py-2" />
          <select value={specs.categoryId} onChange={(event) => setSpecs({ ...specs, categoryId: event.target.value })} className="rounded-md border border-border px-3 py-2">
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <select value={specs.brandId} onChange={(event) => setSpecs({ ...specs, brandId: event.target.value })} className="rounded-md border border-border px-3 py-2">
            {brands.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <input placeholder="CPU" value={specs.cpu} onChange={(event) => setSpecs({ ...specs, cpu: event.target.value })} className="rounded-md border border-border px-3 py-2" />
          <input placeholder="Màn hình" value={specs.display} onChange={(event) => setSpecs({ ...specs, display: event.target.value })} className="rounded-md border border-border px-3 py-2" />
          <input placeholder="Pin" value={specs.battery} onChange={(event) => setSpecs({ ...specs, battery: event.target.value })} className="rounded-md border border-border px-3 py-2" />
          <input placeholder="Hệ điều hành" value={specs.os} onChange={(event) => setSpecs({ ...specs, os: event.target.value })} className="rounded-md border border-border px-3 py-2" />
          <textarea required placeholder="Mô tả" value={specs.description} onChange={(event) => setSpecs({ ...specs, description: event.target.value })} className="md:col-span-2 rounded-md border border-border px-3 py-2" />
        </div>
        {variants.map((variant, index) => (
          <div key={index} className="grid grid-cols-2 md:grid-cols-4 gap-2 border-t border-border pt-3">
            <input required placeholder="SKU" value={variant.sku} onChange={(event) => setVariants(variants.map((item, itemIndex) => itemIndex === index ? { ...item, sku: event.target.value } : item))} className="rounded-md border border-border px-3 py-2" />
            <input required placeholder="Tên cấu hình" value={variant.name} onChange={(event) => setVariants(variants.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item))} className="rounded-md border border-border px-3 py-2" />
            <input required type="number" placeholder="Giá" value={variant.price} onChange={(event) => setVariants(variants.map((item, itemIndex) => itemIndex === index ? { ...item, price: event.target.value } : item))} className="rounded-md border border-border px-3 py-2" />
            <input required type="number" placeholder="Tồn" value={variant.stock} onChange={(event) => setVariants(variants.map((item, itemIndex) => itemIndex === index ? { ...item, stock: event.target.value } : item))} className="rounded-md border border-border px-3 py-2" />
            <input placeholder="RAM GB" value={variant.ram} onChange={(event) => setVariants(variants.map((item, itemIndex) => itemIndex === index ? { ...item, ram: event.target.value } : item))} className="rounded-md border border-border px-3 py-2" />
            <input placeholder="SSD GB" value={variant.ssd} onChange={(event) => setVariants(variants.map((item, itemIndex) => itemIndex === index ? { ...item, ssd: event.target.value } : item))} className="rounded-md border border-border px-3 py-2" />
            <input required placeholder="Màu" value={variant.color} onChange={(event) => setVariants(variants.map((item, itemIndex) => itemIndex === index ? { ...item, color: event.target.value } : item))} className="rounded-md border border-border px-3 py-2" />
            <textarea placeholder="IMEI/Serial, mỗi dòng một máy" value={variant.units} onChange={(event) => setVariants(variants.map((item, itemIndex) => itemIndex === index ? { ...item, units: event.target.value } : item))} className="rounded-md border border-border px-3 py-2" />
          </div>
        ))}
        <div className="flex gap-2">
          <button type="button" onClick={() => setVariants([...variants, emptyVariant()])} className="px-3 py-2 rounded-md border border-border font-label text-label-md cursor-pointer">
            Thêm biến thể
          </button>
          <button type="submit" className={`px-4 py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
            Lưu sản phẩm
          </button>
        </div>
      </form>
    </main>
  );
}

function VariantEditor({ sku, price, stock, onSave }: { sku: string; price: number; stock: number; onSave: (price: number, stock: number) => void }) {
  const [nextPrice, setNextPrice] = useState(String(price));
  const [nextStock, setNextStock] = useState(String(stock));
  return (
    <form
      className="flex flex-wrap items-center gap-2 mt-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(Number(nextPrice), Number(nextStock));
      }}
    >
      <span className="font-label text-label-sm">{sku}</span>
      <input value={nextPrice} onChange={(event) => setNextPrice(event.target.value)} className="w-28 rounded border border-border px-2 py-1" />
      <input value={nextStock} onChange={(event) => setNextStock(event.target.value)} className="w-16 rounded border border-border px-2 py-1" />
      <button type="submit" className="font-label text-label-sm underline cursor-pointer">Lưu</button>
    </form>
  );
}
