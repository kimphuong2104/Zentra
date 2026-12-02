"use client";

import { FormEvent, useState } from "react";
import { accentBtn, primaryBtn } from "@/components/store/ui";

type Category = { name: string; slug: string; count: number };
type Voucher = { code: string; detail: string };

export function AdminCatalog() {
  const [categories, setCategories] = useState<Category[]>([
    { name: "Laptop & MacBook", slug: "/laptop", count: 124 },
    { name: "Điện thoại Flagship", slug: "/dien-thoai", count: 86 },
  ]);
  const [adding, setAdding] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [amount, setAmount] = useState("");
  const [vouchers, setVouchers] = useState<Voucher[]>([{ code: "TECH2026", detail: "Giảm 1.500.000₫ • Đã dùng 142/500 lượt" }]);
  const [notice, setNotice] = useState("");

  function addCategory(event: FormEvent) {
    event.preventDefault();
    if (!draftName.trim()) return;
    const slug = "/" + draftName.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    setCategories((current) => [...current, { name: draftName.trim(), slug, count: 0 }]);
    setDraftName("");
    setAdding(false);
  }

  return (
    <main className="flex-1 p-6 lg:p-8 flex flex-col gap-8">
      <header>
        <h1 className="font-headline text-headline-lg text-foreground">Danh mục, Thương hiệu & Mã khuyến mãi</h1>
        <p className="font-body text-body-md text-muted-foreground">Cấu hình phân cấp danh mục thiết bị, đối tác chính hãng và phát hành Voucher</p>
      </header>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className="bg-card border border-border rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-foreground">Danh mục & Thương hiệu</h2>
            <button type="button" onClick={() => setAdding((value) => !value)} className={`px-3 py-1.5 rounded-md font-label text-label-sm ${primaryBtn}`}>
              + Thêm danh mục
            </button>
          </div>
          {adding && (
            <form onSubmit={addCategory} className="flex gap-2">
              <input value={draftName} onChange={(event) => setDraftName(event.target.value)} placeholder="Tên danh mục" className="flex-1 rounded-md bg-surface-container-low border border-border px-3 py-2 font-body text-body-md" />
              <button type="submit" className={`px-3 py-2 rounded-md font-label text-label-sm ${primaryBtn}`}>
                Lưu
              </button>
            </form>
          )}
          <div className="flex flex-col gap-2.5">
            {categories.map((category) => (
              <div key={category.slug} className="p-3.5 rounded-lg bg-surface-container-low border border-border flex items-center justify-between gap-3">
                <div>
                  {editing === category.slug ? (
                    <input
                      defaultValue={category.name}
                      onBlur={(event) => {
                        setCategories((current) => current.map((item) => (item.slug === category.slug ? { ...item, name: event.target.value } : item)));
                        setEditing(null);
                      }}
                      className="rounded bg-card border border-border px-2 py-1 font-title text-title-md"
                    />
                  ) : (
                    <p className="font-title text-title-md text-foreground">{category.name}</p>
                  )}
                  <p className="font-body text-body-sm text-muted-foreground">Slug: {category.slug} • {category.count} sản phẩm</p>
                </div>
                <button type="button" onClick={() => setEditing(category.slug)} className="px-3 py-1 rounded border border-border font-label text-label-sm cursor-pointer">
                  Sửa
                </button>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t border-border">
            <span className="font-label text-label-md text-foreground block mb-2">Thương hiệu chính hãng đang bật</span>
            <div className="flex flex-wrap gap-2">
              {["Apple", "Samsung", "ASUS ROG", "Lenovo", "Anker"].map((brand) => (
                <span key={brand} className="px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">{brand}</span>
              ))}
            </div>
          </div>
        </section>
        <section className="bg-card border border-border rounded-xl p-6 flex flex-col gap-4">
          <h2 className="font-headline text-headline-md text-foreground">Tạo mã giảm giá (Voucher)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-foreground">Mã Voucher</span>
              <input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="VD: TECH2026" className="rounded-md bg-surface-container-low border border-border px-3 py-2 font-body text-body-md uppercase" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-foreground">Mức giảm (VNĐ hoặc %)</span>
              <input value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="1.500.000₫" className="rounded-md bg-surface-container-low border border-border px-3 py-2 font-body text-body-md tabular-nums" />
            </label>
          </div>
          <button
            type="button"
            className={`w-full py-2.5 rounded-md font-label text-label-md ${accentBtn}`}
            onClick={() => {
              if (!code.trim() || !amount.trim()) {
                setNotice("Nhập đủ mã và mức giảm.");
                return;
              }
              setVouchers((current) => [{ code: code.trim(), detail: `Giảm ${amount.trim()} • Đã dùng 0/500 lượt` }, ...current.filter((item) => item.code !== code.trim())]);
              setNotice(`Đã phát hành ${code.trim()}.`);
              setCode("");
              setAmount("");
            }}
          >
            Phát hành Voucher
          </button>
          {notice && <p className="font-body text-body-sm text-muted-foreground">{notice}</p>}
          <div className="pt-3 border-t border-border flex flex-col gap-2.5">
            <span className="font-label text-label-md text-foreground">Voucher đang hoạt động</span>
            {vouchers.map((voucher) => (
              <div key={voucher.code} className="p-3.5 rounded-lg bg-surface-container-low border border-border flex items-center justify-between gap-3">
                <div>
                  <p className="font-title text-title-md text-foreground">{voucher.code}</p>
                  <p className="font-body text-body-sm text-muted-foreground tabular-nums">{voucher.detail}</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">Đang chạy</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
