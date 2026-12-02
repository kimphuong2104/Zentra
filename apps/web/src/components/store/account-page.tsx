"use client";

import Link from "next/link";
import { useState } from "react";
import { IMG } from "@/lib/catalog";
import { formatVnd } from "@/lib/format";
import { AccountHeader } from "@/components/store/chrome";
import { primaryBtn } from "@/components/store/ui";

const ORDERS = [
  { id: "SD-2026-8841", date: "01/12/2026", status: "Đang giao", tracking: "GHN-89214", name: "iPhone 16 Pro Max 256GB Titan Sa Mạc", imei: "358910442190841", price: 31990000, image: IMG.iphone },
  { id: "SD-2026-8802", date: "15/11/2026", status: "Hoàn thành", tracking: "GHN-77102", name: "MacBook Pro 14 M4 Pro", imei: "C02ZN1X9MD6R", price: 49990000, image: IMG.macbook },
  { id: "SD-2026-8710", date: "02/10/2026", status: "Đã hủy", tracking: "—", name: "Galaxy S25 Ultra 512GB", imei: "—", price: 28990000, image: IMG.galaxy },
];

const FILTERS = ["Tất cả", "Chờ xác nhận", "Đang giao", "Hoàn thành", "Đã hủy"] as const;

export function AccountPage() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Tất cả");
  const [addresses, setAddresses] = useState(["128 Nguyễn Huệ, P. Bến Nghé, Q.1, TP.HCM"]);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const orders = ORDERS.filter((order) => filter === "Tất cả" || order.status === filter);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AccountHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="lg:col-span-4 flex flex-col gap-6">
            <section className="bg-card border border-border rounded-xl p-6 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-primary text-on-primary flex items-center justify-center font-headline text-headline-md shrink-0">MT</div>
              <div>
                <h1 className="font-headline text-headline-md text-foreground">Nguyễn Minh Tuấn</h1>
                <p className="font-body text-body-sm text-muted-foreground">tuan.nguyen@gmail.com • 0908 456 789</p>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">Thành viên VIP Emerald</span>
              </div>
            </section>
            <section className="bg-card border border-border rounded-xl p-6 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-lg text-foreground">Sổ địa chỉ</h2>
                <button type="button" onClick={() => setAdding((value) => !value)} className="font-label text-label-md text-foreground hover:underline cursor-pointer">
                  + Thêm mới
                </button>
              </div>
              {addresses.map((address, index) => (
                <div key={address} className="p-3.5 rounded-lg bg-surface-container-low border border-border">
                  {index === 0 && <span className="px-2 py-0.5 rounded bg-primary text-on-primary font-label text-label-sm">Mặc định</span>}
                  <p className="font-body text-body-md text-foreground mt-1.5">{address}</p>
                </div>
              ))}
              {adding && (
                <form
                  className="flex flex-col gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!draft.trim()) return;
                    setAddresses((current) => [...current, draft.trim()]);
                    setDraft("");
                    setAdding(false);
                  }}
                >
                  <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Số nhà, phường, quận" className="rounded-md bg-surface-container-low border border-border px-3 py-2 font-body text-body-md" />
                  <button type="submit" className={`py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
                    Lưu địa chỉ
                  </button>
                </form>
              )}
            </section>
          </aside>

          <div className="lg:col-span-8 flex flex-col gap-8">
            <section className="bg-card border border-border rounded-xl p-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-headline text-headline-md text-foreground">Lịch sử đơn hàng</h2>
                <div className="flex flex-wrap gap-1.5">
                  {FILTERS.map((item) => (
                    <button key={item} type="button" onClick={() => setFilter(item)} className={`px-3 py-1 rounded-full font-label text-label-sm cursor-pointer ${filter === item ? "bg-primary text-on-primary" : "bg-surface-container text-foreground"}`}>
                      {item}
                    </button>
                  ))}
                </div>
              </div>
              {orders.length === 0 ? (
                <p className="font-body text-body-md text-muted-foreground">Không có đơn ở trạng thái này.</p>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="border border-border rounded-lg p-4 bg-surface-container-low flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border">
                      <span className="font-title text-title-md text-foreground tabular-nums">Đơn #{order.id} • {order.date}</span>
                      <span className="px-2.5 py-1 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm">
                        {order.status}{order.tracking !== "—" ? ` • Vận đơn ${order.tracking}` : ""}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={order.image} alt="" className="w-12 h-12 rounded object-cover border border-border" />
                        <div className="min-w-0">
                          <p className="font-title text-title-md text-foreground">{order.name}</p>
                          <p className="font-body text-body-sm text-muted-foreground">IMEI xuất kho: {order.imei}</p>
                        </div>
                      </div>
                      <span className="font-headline text-headline-sm text-on-accent-container tabular-nums shrink-0">{formatVnd(order.price)}</span>
                    </div>
                  </div>
                ))
              )}
            </section>

            <section className="bg-card border border-border rounded-xl p-6 flex flex-col gap-4">
              <h2 className="font-headline text-headline-md text-foreground">Bảo hành điện tử theo IMEI / Serial</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="border-b border-border font-label text-label-md text-muted-foreground">
                      <th className="py-2.5 pr-4">Thiết bị</th>
                      <th className="py-2.5 pr-4">IMEI / Serial</th>
                      <th className="py-2.5 pr-4">Hạn bảo hành</th>
                      <th className="py-2.5">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border font-body text-body-md">
                    <tr>
                      <td className="py-3 pr-4 font-semibold">MacBook Pro 14 M4 Pro</td>
                      <td className="py-3 pr-4 tabular-nums">C02ZN1X9MD6R</td>
                      <td className="py-3 pr-4 tabular-nums">15/11/2027</td>
                      <td className="py-3"><span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">Còn hiệu lực</span></td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">iPhone 16 Pro Max 256GB</td>
                      <td className="py-3 pr-4 tabular-nums">358910442190841</td>
                      <td className="py-3 pr-4 tabular-nums">01/12/2027</td>
                      <td className="py-3"><span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">Đã kích hoạt</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section className="bg-card border border-border rounded-xl p-6 flex flex-col gap-4">
              <h2 className="font-headline text-headline-md text-foreground">Sản phẩm yêu thích (Wishlist)</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { slug: "ipad-pro-m4", name: "iPad Pro M4 13 inch Wi-Fi", price: 36490000, image: IMG.ipad },
                  { slug: "galaxy-s25-ultra", name: "Samsung Galaxy S25 Ultra", price: 28990000, image: IMG.galaxy },
                ].map((item) => (
                  <div key={item.slug} className="border border-border rounded-lg p-4 bg-surface-container-low flex items-center gap-3">
                    <img src={item.image} alt="" className="w-16 h-16 rounded object-cover border border-border" />
                    <div className="flex-1 min-w-0">
                      <p className="font-title text-title-md text-foreground truncate">{item.name}</p>
                      <p className="font-headline text-headline-sm text-on-accent-container tabular-nums">{formatVnd(item.price)}</p>
                    </div>
                    <Link href={`/products/${item.slug}`} className={`px-3 py-1.5 rounded-md font-label text-label-sm ${primaryBtn}`}>
                      Xem
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
