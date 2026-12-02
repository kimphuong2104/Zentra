"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IMG, productBySlug } from "@/lib/catalog";
import { formatVnd } from "@/lib/format";
import { DetailHeader } from "@/components/store/chrome";
import { useCart } from "@/components/store/cart-context";
import { Icon, accentBtn, primaryBtn } from "@/components/store/ui";

const FULL_SPECS = [
  { label: "Vi xử lý", value: "Apple M4 Pro 12 nhân CPU, 16 nhân Neural Engine" },
  { label: "Đồ họa", value: "16 nhân GPU tích hợp Ray Tracing phần cứng" },
  { label: "Màn hình", value: '14.2" Mini-LED 3024x1964, 1600 nits HDR, ProMotion 120Hz' },
  { label: "Kết nối", value: "3x Thunderbolt 5, HDMI 2.1, Khe thẻ SDXC, Jack 3.5mm, Wi-Fi 6E" },
];

const REVIEWS = [
  { id: "all", author: "Hoàng Anh Tuấn • Đã mua SKU 24GB/512GB", text: "Giao hàng siêu nhanh trong 90 phút tại Q1. Check IMEI kích hoạt bảo hành Apple đủ 12 tháng ngay trên web.", photo: false },
  { id: "photo", author: "Nguyễn Thảo Vy • Đã mua SKU 48GB/1TB", text: "Render video 4K trên DaVinci Resolve mượt, pin dùng cả ngày ở quán cà phê không cần mang sạc.", photo: true },
  { id: "star", author: "Phạm Quốc Huy • Đã mua SKU 24GB/512GB", text: "Quạt gần như không ồn khi compile. Màu Đen bám vân tay nhẹ nếu không lau.", photo: false },
];

export function ProductDetail({ slug }: { slug: string }) {
  const product = productBySlug(slug);
  const router = useRouter();
  const { addLine } = useCart();
  const [skuIndex, setSkuIndex] = useState(0);
  const [color, setColor] = useState(product?.colors[0] ?? "");
  const [image, setImage] = useState(product?.image ?? "");
  const [video, setVideo] = useState(false);
  const [specsOpen, setSpecsOpen] = useState(false);
  const [reviewFilter, setReviewFilter] = useState("Tất cả");

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <DetailHeader name="Không tìm thấy" />
        <main className="max-w-7xl mx-auto px-6 py-16">
          <p className="font-body text-body-lg text-muted-foreground">Không tìm thấy thiết bị này.</p>
          <Link href="/products" className={`inline-flex mt-4 px-4 py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
            Về danh sách
          </Link>
        </main>
      </div>
    );
  }

  const sku = product.skus[skuIndex] ?? product.skus[0];
  const thumbs = [product.image, IMG.hero, IMG.thinkpad];
  const isMac = product.slug === "macbook-pro-14-m4-pro";
  const reviews = REVIEWS.filter((review) => {
    if (reviewFilter === "5 Sao") return true;
    if (reviewFilter === "Có hình ảnh thực tế") return review.photo;
    return true;
  });

  function line() {
    return {
      slug: product!.slug,
      name: product!.slug === "macbook-pro-14-m4-pro" ? "MacBook Pro 14 M4 Pro (2026)" : product!.name,
      sku: sku.sku,
      image: product!.image,
      variantLabel: sku.label,
      color,
      unitPrice: sku.price,
      note: product!.brand === "Apple" ? "Bảo hành Apple VN 12 tháng" : undefined,
      variants: product!.skus.map((item) => ({ label: item.label, price: item.price, sku: item.sku })),
      colors: product!.colors,
    };
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <DetailHeader name={product.name} />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-10">
        <section className="bg-card border border-border rounded-xl p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="relative bg-surface-container-low border border-border rounded-lg overflow-hidden">
              <img src={image || product.image} alt={product.name} className="w-full h-72 sm:h-96 object-cover" />
              {video && (
                <div className="absolute inset-0 bg-foreground/70 text-on-primary flex flex-col items-center justify-center gap-2">
                  <Icon name="play_circle" className="text-[48px]" />
                  <p className="font-title text-title-md">Video review sẽ phát tại đây</p>
                  <button type="button" onClick={() => setVideo(false)} className="font-label text-label-md underline cursor-pointer">
                    Đóng
                  </button>
                </div>
              )}
              <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-card border border-border font-label text-label-sm flex items-center gap-1.5 text-foreground">
                <Icon name="360" className="text-[16px]" /> Xoay góc 360°
              </span>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {thumbs.map((src, index) => (
                <button key={src + index} type="button" onClick={() => { setImage(src); setVideo(false); }} className="cursor-pointer">
                  <img src={src} alt="" className={`h-20 w-full object-cover rounded-md ${image === src && !video ? "border-2 border-primary" : "border border-border"}`} />
                </button>
              ))}
              <button type="button" onClick={() => setVideo(true)} className="h-20 rounded-md border border-border bg-surface-container-low flex flex-col items-center justify-center cursor-pointer">
                <Icon name="play_circle" className="text-[24px] text-foreground" />
                <span className="font-label text-label-sm">Video Review</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                  {product.brand === "Apple" ? "Chính hãng Apple VN" : product.brand}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm tabular-nums">{sku.stock}</span>
              </div>
              <h1 className="font-headline text-headline-lg text-foreground">
                {isMac ? "MacBook Pro 14 inch M4 Pro (2026)" : product.name}
              </h1>
              <p className="font-display text-display-md-mobile lg:text-display-md text-on-accent-container tabular-nums mt-2">{formatVnd(sku.price)}</p>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-foreground">{isMac ? "Phiên bản RAM & SSD" : "Phiên bản"}</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {product.skus.map((option, index) => (
                  <button
                    key={option.sku}
                    type="button"
                    onClick={() => setSkuIndex(index)}
                    className={`p-3 rounded-md text-left cursor-pointer ${index === skuIndex ? "border-2 border-primary bg-primary-container text-on-primary-container" : "border border-border bg-card text-foreground hover:bg-surface-container-low"}`}
                  >
                    <div className="font-title text-title-md">{option.label}</div>
                    <div className={`font-body text-body-sm tabular-nums ${index === skuIndex ? "" : "text-muted-foreground"}`}>{formatVnd(option.price)}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-foreground">Màu sắc</span>
              <div className="flex flex-wrap items-center gap-3">
                {product.colors.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setColor(item)}
                    className={`px-4 py-2 rounded-md font-label text-label-md cursor-pointer ${color === item ? "border-2 border-primary bg-surface-container-low" : "border border-border bg-card hover:bg-surface-container-low"}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  addLine(line());
                  router.push("/checkout");
                }}
                className={`flex-1 text-center py-3.5 px-6 rounded-md font-label text-label-lg ${accentBtn}`}
              >
                Mua ngay (Giao nhanh 2h)
              </button>
              <button
                type="button"
                onClick={() => {
                  addLine(line());
                  router.push("/cart");
                }}
                className={`flex-1 text-center py-3.5 px-6 rounded-md font-label text-label-lg ${primaryBtn}`}
              >
                Thêm vào giỏ hàng
              </button>
            </div>

            <div className="bg-surface-container-low border border-border rounded-lg p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-title text-title-md text-foreground">Thông số kỹ thuật nổi bật</h2>
                <button type="button" onClick={() => setSpecsOpen(true)} className="font-label text-label-md text-foreground hover:underline cursor-pointer">
                  Xem bảng đầy đủ
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 text-body-sm">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="contents">
                    <span className="text-muted-foreground">{spec.label}</span>
                    <span className="font-semibold text-foreground">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {isMac && (
          <section className="bg-card border border-border rounded-xl p-6 lg:p-8 flex flex-col gap-6">
            <h2 className="font-headline text-headline-lg text-foreground">Đánh giá từ người mua & Tóm tắt AI</h2>
            <div className="bg-primary-container border border-border rounded-lg p-5 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Icon name="auto_awesome" className="text-[20px] text-on-primary-container" />
                <span className="font-title text-title-md text-on-primary-container">AI Review Summary (Tổng hợp từ 128 đánh giá)</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-body text-body-md text-on-primary-container">
                <div>
                  <span className="font-bold">Ưu điểm nổi bật:</span> Hiệu năng compile Xcode/Docker cực nhanh, máy mát và quạt hầu như không ồn; màn hình XDR sáng rõ ngoài trời.
                </div>
                <div>
                  <span className="font-bold">Điểm cần cân nhắc:</span> Trọng lượng 1.6kg hơi đầm tay nếu di chuyển nhiều; phiên bản màu Đen dễ bám dấu vân tay nhẹ.
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {["Tất cả (128)", "5 Sao (114)", "Có hình ảnh thực tế (42)"].map((label) => {
                const key = label.startsWith("5") ? "5 Sao" : label.startsWith("Có") ? "Có hình ảnh thực tế" : "Tất cả";
                return (
                  <button key={label} type="button" onClick={() => setReviewFilter(key)} className={`px-3.5 py-1.5 rounded-full font-label text-label-md cursor-pointer ${reviewFilter === key ? "bg-primary text-on-primary" : "bg-surface-container-low border border-border"}`}>
                    {label}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((review) => (
                <article key={review.author} className="border border-border rounded-lg p-4 bg-surface-container-low flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-title text-title-md text-foreground">{review.author}</span>
                    <span className="font-label text-label-sm text-on-accent-container">★★★★★</span>
                  </div>
                  <p className="font-body text-body-md text-foreground">{review.text}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      {specsOpen && (
        <div className="fixed inset-0 z-50 bg-foreground/40 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-card border border-border rounded-xl max-w-2xl w-full p-6 flex flex-col gap-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-headline text-headline-md text-foreground">Bảng thông số kỹ thuật đầy đủ</h3>
              <button type="button" aria-label="Đóng" onClick={() => setSpecsOpen(false)} className="p-1.5 rounded-md border border-border cursor-pointer">
                <Icon name="close" className="text-[20px]" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-body text-body-md">
              {(isMac ? FULL_SPECS : product.specs).map((spec) => (
                <div key={spec.label} className="contents">
                  <span className="text-muted-foreground">{spec.label}</span>
                  <span>{spec.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
