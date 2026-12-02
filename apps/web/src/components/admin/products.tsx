"use client";

import { useMemo, useState } from "react";
import { Icon, accentBtn, primaryBtn } from "@/components/store/ui";

type Row = { name: string; meta: string; skus: string; price: string; stock: string };

const INITIAL: Row[] = [
  { name: "MacBook Pro 14 M4 Pro (2026)", meta: "Laptop • Apple", skus: "4 phiên bản (24GB/48GB)", price: "49.990.000₫", stock: "19 máy" },
  { name: "iPhone 16 Pro Max", meta: "Điện thoại • Apple", skus: "6 phiên bản (256GB–1TB)", price: "31.990.000₫", stock: "42 máy" },
];

export function AdminProducts() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Tất cả danh mục");
  const [brand, setBrand] = useState("Tất cả thương hiệu");
  const [rows, setRows] = useState(INITIAL);
  const [name, setName] = useState("MacBook Air 15 M4 (2026)");
  const [cpu, setCpu] = useState("Apple M4 10-core");
  const [screen, setScreen] = useState('15.3" Liquid Retina • 18 giờ');
  const [saved, setSaved] = useState("");

  const visible = useMemo(
    () =>
      rows.filter((row) => {
        const text = `${row.name} ${row.meta}`.toLowerCase();
        const queryOk = text.includes(query.trim().toLowerCase());
        const categoryOk = category === "Tất cả danh mục" || row.meta.startsWith(category);
        const brandOk = brand === "Tất cả thương hiệu" || row.meta.includes(brand);
        return queryOk && categoryOk && brandOk;
      }),
    [brand, category, query, rows],
  );

  return (
    <main className="flex-1 p-6 lg:p-8 flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-foreground">Quản lý sản phẩm & Biến thể SKU</h1>
          <p className="font-body text-body-md text-muted-foreground">Quản lý cấu hình RAM/SSD/Màu sắc và tồn kho thực tế theo từng phiên bản</p>
        </div>
        <a href="#variant-matrix" className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-md font-label text-label-md ${accentBtn}`}>
          <Icon name="add" className="text-[18px]" /> Tạo sản phẩm & Ma trận biến thể
        </a>
      </header>
      <div className="bg-card border border-border rounded-xl p-4 flex flex-wrap items-center gap-3">
        <input value={query} onChange={(event) => setQuery(event.target.value)} type="search" placeholder="Tìm theo tên máy, mã SKU..." className="flex-1 min-w-[220px] rounded-md bg-surface-container-low border border-border px-3.5 py-2 font-body text-body-md" />
        <select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-md bg-surface-container-low border border-border px-3 py-2 font-body text-body-md">
          <option>Tất cả danh mục</option>
          <option>Laptop</option>
          <option>Điện thoại</option>
          <option>Tablet</option>
        </select>
        <select value={brand} onChange={(event) => setBrand(event.target.value)} className="rounded-md bg-surface-container-low border border-border px-3 py-2 font-body text-body-md">
          <option>Tất cả thương hiệu</option>
          <option>Apple</option>
          <option>Samsung</option>
          <option>ASUS ROG</option>
        </select>
      </div>
      <section className="bg-card border border-border rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="bg-surface-container-low border-b border-border font-label text-label-md text-muted-foreground">
              <th className="p-4">Sản phẩm</th>
              <th className="p-4">Danh mục / Hãng</th>
              <th className="p-4">Số biến thể SKU</th>
              <th className="p-4">Giá từ</th>
              <th className="p-4">Tổng tồn kho</th>
              <th className="p-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border font-body text-body-md">
            {visible.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-4 text-muted-foreground">Không có sản phẩm khớp bộ lọc.</td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr key={row.name}>
                  <td className="p-4 font-semibold">{row.name}</td>
                  <td className="p-4">{row.meta}</td>
                  <td className="p-4 tabular-nums">{row.skus}</td>
                  <td className="p-4 font-semibold text-on-accent-container tabular-nums">{row.price}</td>
                  <td className="p-4"><span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums">{row.stock}</span></td>
                  <td className="p-4 text-right">
                    <a href="#variant-matrix" className="px-3 py-1 rounded border border-border font-label text-label-sm hover:bg-surface-container-low cursor-pointer">
                      Sửa biến thể
                    </a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
      <section id="variant-matrix" className="bg-card border border-border rounded-xl p-6 flex flex-col gap-5 scroll-mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <h2 className="font-headline text-headline-md text-foreground">Tạo mới / Chỉnh sửa thông số động & Ma trận biến thể (/admin/products/new)</h2>
          <span className="px-2.5 py-1 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm">4 SKU được sinh tự động</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Tên sản phẩm</span>
            <input value={name} onChange={(event) => setName(event.target.value)} className="rounded-md bg-surface-container-low border border-border px-3 py-2 font-body text-body-md" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Thông số CPU (Động)</span>
            <input value={cpu} onChange={(event) => setCpu(event.target.value)} className="rounded-md bg-surface-container-low border border-border px-3 py-2 font-body text-body-md" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Màn hình & Pin (Động)</span>
            <input value={screen} onChange={(event) => setScreen(event.target.value)} className="rounded-md bg-surface-container-low border border-border px-3 py-2 font-body text-body-md" />
          </label>
        </div>
        <div className="overflow-x-auto border border-border rounded-lg">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-surface-container-low border-b border-border font-label text-label-md text-muted-foreground">
                <th className="p-3">Mã SKU</th>
                <th className="p-3">Biến thể (RAM / SSD / Màu)</th>
                <th className="p-3">Giá bán (VNĐ)</th>
                <th className="p-3">Tồn kho</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border font-body text-body-sm">
              <tr>
                <td className="p-3 tabular-nums font-semibold">MBA15-M4-16-256-MID</td>
                <td className="p-3">16GB / 256GB / Đêm Thẳm</td>
                <td className="p-3"><input defaultValue="32.990.000" className="w-36 rounded bg-surface-container-low border border-border px-2.5 py-1 tabular-nums" /></td>
                <td className="p-3"><input type="number" defaultValue={15} className="w-20 rounded bg-surface-container-low border border-border px-2.5 py-1 tabular-nums" /></td>
              </tr>
              <tr>
                <td className="p-3 tabular-nums font-semibold">MBA15-M4-24-512-SLV</td>
                <td className="p-3">24GB / 512GB / Bạc</td>
                <td className="p-3"><input defaultValue="38.490.000" className="w-36 rounded bg-surface-container-low border border-border px-2.5 py-1 tabular-nums" /></td>
                <td className="p-3"><input type="number" defaultValue={8} className="w-20 rounded bg-surface-container-low border border-border px-2.5 py-1 tabular-nums" /></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3">
          {saved && <span className="font-body text-body-sm text-foreground">{saved}</span>}
          <button
            type="button"
            className={`px-5 py-2.5 rounded-md font-label text-label-md ${primaryBtn}`}
            onClick={() => {
              setRows((current) =>
                current.some((row) => row.name === name)
                  ? current
                  : [{ name, meta: `Laptop • Apple • ${cpu}`, skus: "4 phiên bản", price: "32.990.000₫", stock: "23 máy" }, ...current],
              );
              setSaved(`Đã lưu ${name}. ${screen}`);
            }}
          >
            Lưu sản phẩm & 4 SKU
          </button>
        </div>
      </section>
    </main>
  );
}
