"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IMG } from "@/lib/catalog";
import { formatVnd } from "@/lib/format";
import { CompareHeader } from "@/components/store/chrome";
import { useCart } from "@/components/store/cart-context";
import { primaryBtn } from "@/components/store/ui";

const COLUMNS = [
  {
    slug: "macbook-pro-14-m4-pro",
    name: "MacBook Pro 14 M4 Pro",
    cta: "Chọn MacBook Pro",
    price: 49990000,
    image: IMG.macbook,
    alt: "MacBook Pro 14 M4 Pro",
    sku: "MBP14-M4P-24-512",
    variant: "24GB RAM / 512GB SSD",
    color: "Đen Không Gian",
  },
  {
    slug: "rog-zephyrus-g16",
    name: "ASUS ROG Zephyrus G16",
    cta: "Chọn ROG Zephyrus",
    price: 45490000,
    image: IMG.rog,
    alt: "ROG Zephyrus G16",
    sku: "G16-U9-32-1TB",
    variant: "32GB RAM / 1TB SSD",
    color: "Đen Eclipse",
  },
  {
    slug: "thinkpad-x1-carbon",
    name: "ThinkPad X1 Carbon G12",
    cta: "Chọn ThinkPad X1",
    price: 44990000,
    image: IMG.thinkpad,
    alt: "ThinkPad X1 Carbon",
    sku: "X1C-G12-32-1TB",
    variant: "32GB RAM / 1TB SSD",
    color: "Đen",
  },
];

const ROWS = [
  {
    label: "Vi xử lý (CPU)",
    different: true,
    cells: [
      { text: "Apple M4 Pro 12-core (Vượt trội đơn/đa nhân)", win: true },
      { text: "Intel Core Ultra 9 185H (16-core)", win: false },
      { text: "Intel Core Ultra 7 155U (12-core)", win: false },
    ],
  },
  {
    label: "Card đồ họa (GPU)",
    different: true,
    cells: [
      { text: "16-core Apple GPU", win: false },
      { text: "NVIDIA RTX 4070 8GB GDDR6 (Mạnh nhất)", win: true },
      { text: "Intel Graphics tích hợp", win: false },
    ],
  },
  {
    label: "RAM / Ổ cứng",
    different: true,
    cells: [
      { text: "24GB Unified / 512GB SSD", win: false },
      { text: "32GB LPDDR5X / 1TB SSD", win: true },
      { text: "32GB LPDDR5X / 1TB SSD", win: true },
    ],
  },
  {
    label: "Màn hình",
    different: true,
    cells: [
      { text: '14.2" XDR 1600 nits • 120Hz', win: true },
      { text: '16" OLED 2.5K • 240Hz', win: false },
      { text: '14" OLED 2.8K • 120Hz', win: false },
    ],
  },
  {
    label: "Trọng lượng",
    different: true,
    cells: [
      { text: "1.60 kg", win: false },
      { text: "1.85 kg", win: false },
      { text: "1.09 kg (Nhẹ nhất)", win: true },
    ],
  },
  {
    label: "Thời lượng pin",
    different: true,
    cells: [
      { text: "Lên tới 22 giờ", win: true },
      { text: "Lên tới 9 giờ", win: false },
      { text: "Lên tới 15 giờ", win: false },
    ],
  },
  {
    label: "Bảo hành",
    different: false,
    cells: [
      { text: "Chính hãng 12 tháng", win: false },
      { text: "Chính hãng 12 tháng", win: false },
      { text: "Chính hãng 12 tháng", win: false },
    ],
  },
];

export function ComparePage() {
  const [onlyDiff, setOnlyDiff] = useState(true);
  const router = useRouter();
  const { addLine } = useCart();
  const rows = ROWS.filter((row) => (onlyDiff ? row.different : true));

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <CompareHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-lg text-foreground">Đối chiếu trực tiếp 3 mẫu Laptop</h2>
            <p className="font-body text-body-md text-muted-foreground">Các thông số vượt trội hơn được tự động tô sáng màu xanh ngọc để bạn dễ quyết định.</p>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-card border border-border font-label text-label-md cursor-pointer">
            <input type="checkbox" checked={onlyDiff} onChange={(event) => setOnlyDiff(event.target.checked)} className="rounded border-border text-foreground focus:ring-ring" />
            <span>Chỉ hiện điểm khác biệt</span>
          </label>
        </div>
        <div className="bg-card border border-border rounded-xl overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-border bg-surface-container-low">
                <th className="p-5 w-1/4 font-label text-label-lg text-muted-foreground align-top">Thông số</th>
                {COLUMNS.map((column) => (
                  <th key={column.slug} className="p-5 w-1/4">
                    <div className="flex flex-col gap-3">
                      <img src={column.image} alt={column.alt} className="w-full h-36 object-cover rounded-md border border-border bg-card" />
                      <span className="font-title text-title-lg text-foreground">{column.name}</span>
                      <span className="font-headline text-headline-sm text-on-accent-container tabular-nums">{formatVnd(column.price)}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border font-body text-body-md">
              {rows.map((row) => (
                <tr key={row.label}>
                  <td className="p-4 font-label text-label-md text-muted-foreground">{row.label}</td>
                  {row.cells.map((cell, index) => (
                    <td key={`${row.label}-${index}`} className={`p-4 tabular-nums ${cell.win ? "bg-primary-container/60 font-semibold text-on-primary-container" : ""}`}>
                      {cell.text}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className="p-4" />
                {COLUMNS.map((column) => (
                  <td key={column.slug} className="p-4">
                    <button
                      type="button"
                      onClick={() => {
                        addLine({
                          slug: column.slug,
                          name: column.name,
                          sku: column.sku,
                          image: column.image,
                          variantLabel: column.variant,
                          color: column.color,
                          unitPrice: column.price,
                        });
                        router.push("/cart");
                      }}
                      className={`block w-full text-center py-2.5 rounded-md font-label text-label-md ${primaryBtn}`}
                    >
                      {column.cta}
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="font-body text-body-sm text-muted-foreground">
          Muốn xem thêm máy? <Link href="/products" className="text-foreground underline">Quay lại danh sách</Link>
        </p>
      </main>
    </div>
  );
}
