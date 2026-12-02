"use client";

import { FormEvent, useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { formatVnd } from "@/lib/format";
import { ORDER_STATUS_LABEL, type Address, type AuthUser, type Order, type OrderStatus } from "@/lib/types";
import { createAddress, formatAddress, listAddresses } from "@/features/checkout";
import { AccountHeader } from "@/components/store/chrome";
import { useToast } from "@/components/store/feedback";
import { RequireAuth } from "@/features/auth/guard";
import { primaryBtn } from "@/components/store/ui";

const FILTERS: { id: "ALL" | OrderStatus; label: string }[] = [
  { id: "ALL", label: "Tất cả" },
  { id: "PENDING", label: "Chờ thanh toán" },
  { id: "SHIPPING", label: "Đang giao" },
  { id: "DELIVERED", label: "Đã giao" },
  { id: "CANCELLED", label: "Đã hủy" },
];

export function AccountPage() {
  return (
    <RequireAuth>
      <AccountBody />
    </RequireAuth>
  );
}

function AccountBody() {
  const { notify } = useToast();
  const [me, setMe] = useState<AuthUser | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [review, setReview] = useState({ orderItemId: "", rating: 5, comment: "" });

  async function load() {
    setLoading(true);
    try {
      const [profile, history, addressRows] = await Promise.all([api<AuthUser>("/users/me"), api<Order[]>("/orders"), listAddresses()]);
      setMe(profile);
      setOrders(history);
      setAddresses(addressRows);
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

  async function addAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await createAddress({
        fullName: String(form.get("fullName") ?? ""),
        phone: String(form.get("phone") ?? ""),
        line1: String(form.get("line1") ?? ""),
        city: String(form.get("city") ?? ""),
        district: String(form.get("district") ?? ""),
      });
      event.currentTarget.reset();
      setAddresses(await listAddresses());
    } catch (reason) {
      notify(errorMessage(reason));
    }
  }

  async function sendReview(event: FormEvent) {
    event.preventDefault();
    try {
      await api("/reviews", { method: "POST", body: JSON.stringify(review) });
      notify("Đã gửi đánh giá");
      setReview({ orderItemId: "", rating: 5, comment: "" });
      setOrders(await api<Order[]>("/orders"));
    } catch (reason) {
      notify(errorMessage(reason));
    }
  }

  const visible = orders.filter((order) => filter === "ALL" || order.status === filter);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AccountHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {loading ? <p className="font-body text-body-md text-muted-foreground">Đang tải tài khoản...</p> : null}
        {error ? <p className="font-body text-body-md text-destructive">{error}</p> : null}
        {me ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <aside className="lg:col-span-4 flex flex-col gap-6">
              <section className="bg-card border border-border rounded-xl p-6">
                <h1 className="font-headline text-headline-md">{me.fullName}</h1>
                <p className="font-body text-body-sm text-muted-foreground">{me.email}{me.phone ? ` • ${me.phone}` : ""}</p>
                <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-primary-container font-label text-label-sm">{me.role === "ADMIN" ? "Quản trị" : "Khách hàng"}</span>
              </section>
              <section className="bg-card border border-border rounded-xl p-6 flex flex-col gap-3">
                <h2 className="font-title text-title-lg">Sổ địa chỉ</h2>
                {addresses.map((address) => (
                  <div key={address.id} className="p-3 rounded-lg bg-surface-container-low border border-border">
                    {address.isDefault ? <span className="px-2 py-0.5 rounded bg-primary text-on-primary font-label text-label-sm">Mặc định</span> : null}
                    <p className="font-body text-body-md mt-1">{address.fullName} • {address.phone}</p>
                    <p className="font-body text-body-sm text-muted-foreground">{formatAddress(address)}</p>
                  </div>
                ))}
                <form onSubmit={addAddress} className="flex flex-col gap-2">
                  <input name="fullName" required placeholder="Họ và tên" className="rounded-md border border-border px-3 py-2 font-body text-body-sm" />
                  <input name="phone" required placeholder="Số điện thoại" className="rounded-md border border-border px-3 py-2 font-body text-body-sm" />
                  <input name="line1" required placeholder="Địa chỉ" className="rounded-md border border-border px-3 py-2 font-body text-body-sm" />
                  <input name="district" placeholder="Quận / huyện" className="rounded-md border border-border px-3 py-2 font-body text-body-sm" />
                  <input name="city" required placeholder="Tỉnh / thành" className="rounded-md border border-border px-3 py-2 font-body text-body-sm" />
                  <button type="submit" className={`py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
                    Thêm địa chỉ
                  </button>
                </form>
              </section>
            </aside>
            <section className="lg:col-span-8 flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                {FILTERS.map((item) => (
                  <button key={item.id} type="button" onClick={() => setFilter(item.id)} className={`px-3 py-1.5 rounded-full font-label text-label-sm cursor-pointer ${filter === item.id ? "bg-primary text-on-primary" : "bg-card border border-border"}`}>
                    {item.label}
                  </button>
                ))}
              </div>
              {visible.length === 0 && !loading ? <p className="font-body text-body-md text-muted-foreground">Chưa có đơn hàng trong bộ lọc này.</p> : null}
              {visible.map((order) => (
                <article key={order.id} className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3">
                  <div className="flex flex-wrap justify-between gap-2">
                    <h2 className="font-title text-title-lg tabular-nums">{order.orderCode}</h2>
                    <span className="font-label text-label-md">{ORDER_STATUS_LABEL[order.status]}</span>
                  </div>
                  <p className="font-body text-body-sm text-muted-foreground">{new Date(order.createdAt).toLocaleString("vi-VN")} • {order.shippingAddress}</p>
                  {order.items.map((item) => (
                    <div key={item.id} className="flex flex-wrap justify-between gap-2 border-t border-border pt-3">
                      <div>
                        <p className="font-body text-body-md">{item.productName}</p>
                        <p className="font-body text-body-sm text-muted-foreground">{item.variantName} • {item.sku} × {item.quantity}</p>
                        {item.units.map((unit) => (
                          <p key={unit.id} className="font-label text-label-sm">{unit.imei ? `IMEI ${unit.imei}` : `Serial ${unit.serialNumber}`}</p>
                        ))}
                      </div>
                      <span className="tabular-nums font-label text-label-md">{formatVnd(item.unitPrice * item.quantity)}</span>
                    </div>
                  ))}
                  <p className="font-headline text-headline-sm tabular-nums text-right">{formatVnd(order.total)}</p>
                  {order.status === "DELIVERED"
                    ? order.items.filter((item) => !item.review).map((item) => (
                        <form key={item.id} onSubmit={sendReview} className="flex flex-col gap-2 bg-surface-container-low rounded-lg p-3">
                          <span className="font-label text-label-sm">Đánh giá {item.productName}</span>
                          <select value={review.orderItemId === item.id ? review.rating : 5} onChange={(event) => setReview({ orderItemId: item.id, rating: Number(event.target.value), comment: review.orderItemId === item.id ? review.comment : "" })} className="rounded-md border border-border px-2 py-1">
                            {[5, 4, 3, 2, 1].map((score) => (
                              <option key={score} value={score}>{score} sao</option>
                            ))}
                          </select>
                          <textarea required minLength={2} placeholder="Nhận xét" value={review.orderItemId === item.id ? review.comment : ""} onChange={(event) => setReview({ orderItemId: item.id, rating: review.orderItemId === item.id ? review.rating : 5, comment: event.target.value })} className="rounded-md border border-border px-3 py-2 font-body text-body-sm" />
                          <button type="submit" className={`self-start px-3 py-2 rounded-md font-label text-label-sm ${primaryBtn}`}>
                            Gửi đánh giá
                          </button>
                        </form>
                      ))
                    : null}
                </article>
              ))}
            </section>
          </div>
        ) : null}
      </main>
    </div>
  );
}
