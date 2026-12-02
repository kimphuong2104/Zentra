"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { IMG, PRODUCTS } from "@/lib/catalog";
import { formatVnd } from "@/lib/format";
import { AiAssistant, Footer, HomeHeader, UtilityBar } from "@/components/store/chrome";
import { useCart } from "@/components/store/cart-context";
import { Icon, primaryBtn } from "@/components/store/ui";

const FLASH = [
  { slug: "iphone-16-pro-max", name: "iPhone 16 Pro Max 256GB", blurb: "Titan Sa Mạc • VN/A Chính hãng", price: 31990000, compare: 36490000, off: "-12%", sold: "Đã bán 16/20 suất", width: "w-4/5", image: IMG.iphone, alt: "iPhone 16 Pro Max" },
  { slug: "galaxy-s25-ultra", name: "Galaxy S25 Ultra 512GB", blurb: "Snapdragon 8 Elite • Bút S-Pen", price: 28990000, compare: 33990000, off: "-15%", sold: "Đã bán 11/15 suất", width: "w-3/4", image: IMG.galaxy, alt: "Galaxy S25 Ultra" },
  { slug: "rog-zephyrus-g16", name: "ROG Zephyrus G16 OLED", blurb: "Ultra 9 • RTX 4070 • 32GB/1TB", price: 45490000, compare: 55490000, off: "-18%", sold: "Đã bán 6/10 suất", width: "w-2/3", image: IMG.rog, alt: "ROG Zephyrus G16" },
  { slug: "airpods-max", name: "Apple AirPods Max USB-C", blurb: "Chống ồn chủ động • Spatial Audio", price: 12490000, compare: 14490000, off: "-14%", sold: "Đã bán 9/18 suất", width: "w-1/2", image: IMG.airpods, alt: "AirPods Max USB-C" },
];

const USE_CASES = [
  { icon: "code", tone: "bg-primary text-on-primary", title: "Lập trình & Đồ họa", text: "RAM từ 24GB, màn chuẩn màu P3, chip M4 Pro / Ultra 9.", query: "Lập trình" },
  { icon: "sports_esports", tone: "bg-accent text-on-accent", title: "Gaming Hiệu năng cao", text: "GPU RTX 4060–4080, tản nhiệt buồng hơi, màn 165Hz–240Hz.", query: "Gaming" },
  { icon: "work", tone: "bg-secondary text-on-secondary", title: "Văn phòng mỏng nhẹ", text: "Trọng lượng dưới 1.2kg, pin 15+ giờ, sạc nhanh Type-C.", query: "Văn phòng" },
  { icon: "photo_camera", tone: "bg-primary text-on-primary", title: "Chụp ảnh & Sáng tạo", text: "Camera tele 5x, quay Log 4K120, màn hình OLED 2000 nits.", query: "Sáng tạo" },
];

const BRANDS = ["Tất cả", "Apple", "Samsung", "ASUS ROG", "Lenovo"] as const;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function HomePage() {
  const { addCompare } = useCart();
  const [brand, setBrand] = useState<(typeof BRANDS)[number]>("Tất cả");
  const [remaining, setRemaining] = useState(2 * 3600 + 45 * 60 + 18);

  useEffect(() => {
    const timer = window.setInterval(() => setRemaining((value) => (value > 0 ? value - 1 : 0)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const featuredOrder = ["macbook-pro-14-m4-pro", "ipad-pro-m4", "thinkpad-x1-carbon", "anker-gan-100w"];
  const featured = featuredOrder
    .map((slug) => PRODUCTS.find((item) => item.slug === slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .filter((item) => {
      if (brand === "Tất cả") return true;
      if (brand === "Lenovo") return item.brand.startsWith("Lenovo");
      return item.brand === brand;
    });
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
            <div className="lg:col-span-6 p-6 sm:p-8 lg:p-12 flex flex-col gap-5">
              <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-accent-container text-on-accent-container">
                <Icon name="bolt" className="text-[16px]" />
                <span className="font-label text-label-md">FLAGSHIP MỚI NHẤT 2026 • TRẢ GÓP 0%</span>
              </div>
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-foreground text-balance">
                MacBook Pro M4 & iPhone 16 Pro Max Chính Hãng
              </h1>
              <p className="font-body text-body-lg text-muted-foreground max-w-prose text-pretty">
                Sẵn hàng đủ cấu hình RAM/SSD, thu cũ đổi mới trợ giá đến 4 triệu đồng và kích hoạt bảo hành điện tử theo IMEI ngay khi nhận máy.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/products/macbook-pro-14-m4-pro"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-accent text-on-accent font-label text-label-lg cursor-pointer hover:bg-accent-container hover:text-on-accent-container transition-colors duration-state-change"
                >
                  <span>Đặt mua Flagship ngay</span>
                  <Icon name="arrow_forward" className="text-[20px]" />
                </Link>
                <Link
                  href="/compare"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-card text-foreground border border-border font-label text-label-lg cursor-pointer hover:bg-primary-container transition-colors duration-state-change"
                >
                  So sánh cấu hình
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6 bg-surface-container-low h-full flex items-center justify-center p-6">
              <img src={IMG.hero} alt="Flagship MacBook Pro và iPhone 16 Pro Max" className="w-full h-80 lg:h-96 object-cover rounded-lg border border-border" />
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-section">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ["laptop_mac", "Laptop", "124 mẫu sẵn hàng"],
              ["smartphone", "Điện thoại", "86 mẫu Flagship"],
              ["tablet_mac", "Tablet", "38 mẫu OLED"],
              ["headphones", "Phụ kiện", "Sạc GaN, tai nghe"],
            ].map(([icon, title, text]) => (
              <Link key={title} href={`/products?q=${encodeURIComponent(title)}`} className="bg-card border border-border rounded-lg p-5 flex items-center gap-4 hover:bg-surface-container-low transition-colors duration-card-hover cursor-pointer">
                <div className="w-12 h-12 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <Icon name={icon} className="text-[26px]" />
                </div>
                <div>
                  <h2 className="font-title text-title-lg text-foreground">{title}</h2>
                  <p className="font-body text-body-sm text-muted-foreground">{text}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-section">
          <div className="bg-card border border-border rounded-xl p-6 lg:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-accent text-on-accent flex items-center justify-center">
                  <Icon name="local_fire_department" className="text-[24px]" />
                </div>
                <div>
                  <h2 className="font-headline text-headline-lg text-foreground">Flash Sale Cuối Ngày</h2>
                  <p className="font-body text-body-md text-muted-foreground">Giá sốc giới hạn số lượng — Kết thúc sau</p>
                </div>
              </div>
              <div className="flex items-center gap-2 tabular-nums" aria-live="polite">
                {[pad(hours), pad(minutes), pad(seconds)].map((part, index) => (
                  <span key={part + index} className="contents">
                    {index > 0 && <span className="font-headline text-headline-sm text-foreground">:</span>}
                    <span className="px-3 py-1.5 rounded-md bg-accent text-on-accent font-headline text-headline-sm">{part}</span>
                  </span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
              {FLASH.map((item) => (
                <article key={item.slug} className="bg-surface-container-low border border-border rounded-lg p-4 flex flex-col justify-between gap-3 h-full">
                  <div className="flex flex-col gap-3">
                    <div className="relative">
                      <img src={item.image} alt={item.alt} className="w-full h-44 object-cover rounded-md bg-card" />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-accent text-on-accent font-label text-label-sm tabular-nums">{item.off}</span>
                    </div>
                    <h3 className="font-title text-title-md text-foreground">{item.name}</h3>
                    <p className="font-body text-body-sm text-muted-foreground">{item.blurb}</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="font-headline text-headline-sm text-on-accent-container tabular-nums">{formatVnd(item.price)}</span>
                      <span className="font-body text-body-sm text-muted-foreground line-through tabular-nums">{formatVnd(item.compare)}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                      <div className={`h-full bg-accent rounded-full ${item.width}`} />
                    </div>
                    <span className="font-label text-label-sm text-foreground tabular-nums">{item.sold}</span>
                    <Link href={`/products/${item.slug}`} className={`mt-1 w-full text-center py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
                      Mua giá sốc
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-section">
          <div className="mb-6">
            <h2 className="font-headline text-headline-lg text-foreground">Chọn máy theo nhu cầu sử dụng</h2>
            <p className="font-body text-body-md text-muted-foreground">Lọc nhanh cấu hình tối ưu cho công việc và giải trí của bạn</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {USE_CASES.map((item) => (
              <Link key={item.title} href={`/products?q=${encodeURIComponent(item.query)}`} className="bg-card border border-border rounded-lg p-6 flex flex-col gap-3 hover:bg-primary-container transition-colors duration-card-hover cursor-pointer">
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
            <h2 className="font-headline text-headline-lg text-foreground">Sản phẩm nổi bật</h2>
            <div className="flex flex-wrap items-center gap-2">
              {BRANDS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setBrand(item)}
                  className={`px-3.5 py-1.5 rounded-full font-label text-label-md cursor-pointer ${item === brand ? "bg-primary text-on-primary" : "bg-card border border-border text-foreground hover:bg-surface-container-low"}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          {featured.length === 0 ? (
            <p className="font-body text-body-md text-muted-foreground">Chưa có sản phẩm nổi bật cho thương hiệu này.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {featured.map((item) => (
                <article key={item.slug} className="bg-card border border-border rounded-lg p-5 shadow-sm flex flex-col justify-between gap-4 h-full">
                  <div className="flex flex-col gap-3">
                    <img src={item.image} alt={item.name} className="w-full h-48 object-cover rounded-md bg-surface-container-low" />
                    <span className="self-start px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">{item.featuredTag}</span>
                    <h3 className="font-title text-title-lg text-foreground">{item.name}</h3>
                    <p className="font-body text-body-sm text-muted-foreground">{item.blurb}</p>
                  </div>
                  <div className="flex flex-col gap-3 pt-2 border-t border-border">
                    <p className="font-headline text-headline-sm text-on-accent-container tabular-nums">{formatVnd(item.price)}</p>
                    <div className="flex items-center gap-2">
                      <Link href={`/products/${item.slug}`} className={`flex-1 text-center py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
                        Xem chi tiết
                      </Link>
                      <Link
                        href="/compare"
                        aria-label={`So sánh ${item.name}`}
                        onClick={() => addCompare(item.slug)}
                        className="p-2 rounded-md border border-border text-foreground hover:bg-primary-container cursor-pointer"
                      >
                        <Icon name="compare_arrows" className="text-[18px]" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
      <AiAssistant />
    </div>
  );
}
