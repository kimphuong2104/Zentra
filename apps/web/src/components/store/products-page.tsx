"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PRODUCTS, type Brand, type CatalogProduct } from "@/lib/catalog";
import { formatVnd } from "@/lib/format";
import { ProductsHeader } from "@/components/store/chrome";
import { useCart } from "@/components/store/cart-context";
import { Icon, primaryBtn } from "@/components/store/ui";

const BRANDS: { name: Brand; count: number }[] = [
  { name: "Apple", count: 6 },
  { name: "ASUS ROG", count: 4 },
  { name: "Lenovo ThinkPad", count: 5 },
  { name: "Samsung", count: 3 },
];
const CPUS = ["Apple M4 Pro", "Core Ultra 9", "Ryzen AI 9"] as const;
const RAMS = [16, 24, 32, 64] as const;
const PRICES = [
  { id: "under", label: "Dưới 25 triệu" },
  { id: "mid", label: "25 – 50 triệu" },
  { id: "over", label: "Trên 50 triệu" },
] as const;
type SortKey = "featured" | "asc" | "desc" | "new";
const SHOWCASE = ["macbook-pro-14-m4-pro", "rog-zephyrus-g16", "thinkpad-x1-carbon"];

function matchesPrice(product: CatalogProduct, price: string) {
  if (price === "under") return product.price < 25000000;
  if (price === "mid") return product.price >= 25000000 && product.price <= 50000000;
  if (price === "over") return product.price > 50000000;
  return true;
}

export function ProductsPage() {
  const params = useSearchParams();
  const initialQuery = params.get("q") ?? "Laptop lập trình RAM 24GB+";
  const [query, setQuery] = useState(initialQuery);
  const [brands, setBrands] = useState<string[]>(["Apple", "ASUS ROG"]);
  const [price, setPrice] = useState("mid");
  const [cpus, setCpus] = useState<string[]>(["Apple M4 Pro"]);
  const [rams, setRams] = useState<number[]>([24, 32]);
  const [storage, setStorage] = useState("SSD 512GB – 1TB NVMe");
  const [gpu, setGpu] = useState("Tất cả Card đồ họa");
  const [screen, setScreen] = useState('Màn hình: 14" – 16"');
  const [sort, setSort] = useState<SortKey>("featured");
  const [listView, setListView] = useState(false);
  const [dirty, setDirty] = useState(false);
  const { addCompare } = useCart();

  const visible = useMemo(() => {
    const source = dirty
      ? PRODUCTS.filter((product) => {
          const brandOk = brands.length === 0 || brands.includes(product.brand);
          const cpuOk = cpus.length === 0 || cpus.includes(product.cpu) || (cpus.includes("Ryzen AI 9") && product.cpu === "Khác" && product.category === "Laptop");
          const ramOk = rams.length === 0 || product.ram === 0 || rams.includes(product.ram);
          const text = `${product.name} ${product.blurb} ${product.category} ${query}`.toLowerCase();
          const queryOk = !query.trim() || text.includes(query.trim().toLowerCase()) || ["laptop", "lập trình", "ram", "flagship", "gaming", "văn phòng", "sáng tạo", "phụ kiện", "điện thoại", "tablet"].some((token) => query.toLowerCase().includes(token) && (product.category.toLowerCase().includes(token) || product.blurb.toLowerCase().includes(token) || product.name.toLowerCase().includes(token)));
          return brandOk && cpuOk && ramOk && matchesPrice(product, price) && queryOk;
        })
      : PRODUCTS.filter((product) => SHOWCASE.includes(product.slug));
    const sorted = [...source];
    if (sort === "asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "desc") sorted.sort((a, b) => b.price - a.price);
    if (sort === "new") sorted.reverse();
    return sorted;
  }, [brands, cpus, dirty, price, query, rams, sort]);

  function touch() {
    setDirty(true);
  }

  function toggleBrand(brand: string) {
    touch();
    setBrands((current) => (current.includes(brand) ? current.filter((item) => item !== brand) : [...current, brand]));
  }

  function toggleCpu(cpu: string) {
    touch();
    setCpus((current) => (current.includes(cpu) ? current.filter((item) => item !== cpu) : [...current, cpu]));
  }

  function toggleRam(ram: number) {
    touch();
    setRams((current) => (current.includes(ram) ? current.filter((item) => item !== ram) : [...current, ram]));
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <ProductsHeader
        query={query}
        onQuery={(value) => {
          setQuery(value);
          touch();
        }}
      />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="bg-primary-container border border-border rounded-lg p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Icon name="auto_awesome" className="text-[22px]" />
            </div>
            <div>
              <h1 className="font-title text-title-lg text-on-primary-container">Gợi ý thông minh cho: “{query || "tất cả thiết bị"}”</h1>
              <p className="font-body text-body-md text-on-primary-container">
                AI đề xuất ưu tiên chip Apple M4 Pro / Intel Core Ultra 7, RAM tối thiểu 24GB và SSD NVMe tốc độ cao để chạy Docker & IDE mượt mà.
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-card text-foreground border border-border font-label text-label-md tabular-nums">
            {dirty ? `Tìm thấy ${visible.length} thiết bị phù hợp` : "Tìm thấy 18 thiết bị phù hợp"}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-3 bg-card border border-border rounded-lg p-5 flex flex-col gap-5">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="font-headline text-headline-sm text-foreground">Bộ lọc cấu hình</h2>
              <button
                type="button"
                className="font-label text-label-sm text-on-accent-container hover:underline cursor-pointer"
                onClick={() => {
                  setBrands([]);
                  setPrice("");
                  setCpus([]);
                  setRams([]);
                  setStorage("SSD 512GB – 1TB NVMe");
                  setGpu("Tất cả Card đồ họa");
                  setScreen('Màn hình: 14" – 16"');
                  setDirty(true);
                }}
              >
                Đặt lại
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-foreground">Thương hiệu</span>
              {BRANDS.map((brand) => (
                <label key={brand.name} className="flex items-center gap-2 font-body text-body-md cursor-pointer">
                  <input type="checkbox" checked={brands.includes(brand.name)} onChange={() => toggleBrand(brand.name)} className="rounded border-border text-foreground focus:ring-ring" />
                  {brand.name} ({brand.count})
                </label>
              ))}
            </div>
            <div className="flex flex-col gap-2 pt-3 border-t border-border">
              <span className="font-label text-label-md text-foreground">Khoảng giá</span>
              {PRICES.map((item) => (
                <label key={item.id} className="flex items-center gap-2 font-body text-body-md cursor-pointer">
                  <input type="radio" name="price" checked={price === item.id} onChange={() => { setPrice(item.id); touch(); }} className="border-border text-foreground focus:ring-ring" />
                  {item.label}
                </label>
              ))}
            </div>
            <div className="flex flex-col gap-2 pt-3 border-t border-border">
              <span className="font-label text-label-md text-foreground">Vi xử lý (CPU)</span>
              <div className="flex flex-wrap gap-1.5">
                {CPUS.map((cpu) => (
                  <button key={cpu} type="button" onClick={() => toggleCpu(cpu)} className={`px-2.5 py-1 rounded font-label text-label-sm cursor-pointer ${cpus.includes(cpu) ? "bg-primary text-on-primary" : "bg-surface-container text-foreground"}`}>
                    {cpu}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2 pt-3 border-t border-border">
              <span className="font-label text-label-md text-foreground">Dung lượng RAM</span>
              <div className="flex flex-wrap gap-1.5">
                {RAMS.map((ram) => (
                  <button key={ram} type="button" onClick={() => toggleRam(ram)} className={`px-2.5 py-1 rounded font-label text-label-sm cursor-pointer ${rams.includes(ram) ? "bg-primary text-on-primary" : "bg-surface-container text-foreground"}`}>
                    {ram}GB
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2 pt-3 border-t border-border">
              <span className="font-label text-label-md text-foreground">Ổ cứng & GPU</span>
              <select value={storage} onChange={(event) => { setStorage(event.target.value); touch(); }} className="w-full rounded-md bg-surface-container-low border border-border font-body text-body-sm py-2">
                <option>SSD 512GB – 1TB NVMe</option>
                <option>SSD 2TB NVMe</option>
              </select>
              <select value={gpu} onChange={(event) => { setGpu(event.target.value); touch(); }} className="w-full rounded-md bg-surface-container-low border border-border font-body text-body-sm py-2">
                <option>Tất cả Card đồ họa</option>
                <option>GPU tích hợp 16–20 nhân</option>
                <option>NVIDIA RTX 4070 8GB</option>
              </select>
              <select value={screen} onChange={(event) => { setScreen(event.target.value); touch(); }} className="w-full rounded-md bg-surface-container-low border border-border font-body text-body-sm py-2">
                <option>Màn hình: 14&quot; – 16&quot;</option>
                <option>13&quot; – 14&quot; Mỏng nhẹ</option>
              </select>
            </div>
          </aside>

          <section className="lg:col-span-9 flex flex-col gap-5">
            <div className="bg-card border border-border rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-label text-label-md text-muted-foreground mr-1">Sắp xếp:</span>
                {[
                  ["featured", "Nổi bật"],
                  ["asc", "Giá tăng dần"],
                  ["desc", "Giá giảm dần"],
                  ["new", "Mới nhất"],
                ].map(([key, label]) => (
                  <button key={key} type="button" onClick={() => setSort(key as SortKey)} className={`px-3 py-1.5 rounded-md font-label text-label-md cursor-pointer ${sort === key ? "bg-primary text-on-primary" : "bg-surface-container-low border border-border text-foreground hover:bg-primary-container"}`}>
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-md border border-border">
                <button type="button" aria-label="Chế độ lưới" onClick={() => setListView(false)} className={`p-1.5 rounded cursor-pointer ${listView ? "text-foreground hover:bg-card" : "bg-primary text-on-primary"}`}>
                  <Icon name="grid_view" className="text-[20px]" />
                </button>
                <button type="button" aria-label="Chế độ danh sách" onClick={() => setListView(true)} className={`p-1.5 rounded cursor-pointer ${listView ? "bg-primary text-on-primary" : "text-foreground hover:bg-card"}`}>
                  <Icon name="view_list" className="text-[20px]" />
                </button>
              </div>
            </div>
            {visible.length === 0 ? (
              <p className="bg-card border border-border rounded-lg p-6 font-body text-body-md text-muted-foreground">Không có thiết bị khớp bộ lọc. Hãy đặt lại để xem toàn bộ danh mục.</p>
            ) : (
              <div className={`grid gap-5 items-stretch ${listView ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"}`}>
                {visible.map((product) => (
                  <article key={product.slug} className={`bg-card border border-border rounded-lg p-5 flex justify-between gap-4 h-full ${listView ? "flex-col sm:flex-row sm:items-center" : "flex-col"}`}>
                    <div className={`flex flex-col gap-3 ${listView ? "sm:flex-row sm:items-center sm:flex-1" : ""}`}>
                      <img src={product.image} alt={product.name} className={`object-cover rounded-md bg-surface-container-low ${listView ? "w-full sm:w-40 h-44 sm:h-28" : "w-full h-44"}`} />
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-3">
                          <span className={`px-2 py-0.5 rounded-full font-label text-label-sm ${product.badgeTone === "sale" ? "bg-accent-container text-on-accent-container" : "bg-primary-container text-on-primary-container"}`}>{product.badge}</span>
                          <span className="font-label text-label-sm text-muted-foreground tabular-nums">{product.rating}</span>
                        </div>
                        <h3 className="font-title text-title-lg text-foreground">{product.name}</h3>
                        <p className="font-body text-body-sm text-muted-foreground">{product.blurb}</p>
                      </div>
                    </div>
                    <div className={`flex flex-col gap-2 pt-3 border-t border-border ${listView ? "sm:border-t-0 sm:pt-0 sm:min-w-48" : ""}`}>
                      <span className="font-headline text-headline-sm text-on-accent-container tabular-nums">{formatVnd(product.price)}</span>
                      <div className="flex gap-2">
                        <Link href={`/products/${product.slug}`} className={`flex-1 text-center py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
                          Xem cấu hình
                        </Link>
                        <Link href="/compare" onClick={() => addCompare(product.slug)} className="px-3 py-2 rounded-md border border-border text-foreground font-label text-label-md hover:bg-surface-container-low cursor-pointer">
                          + So sánh
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
