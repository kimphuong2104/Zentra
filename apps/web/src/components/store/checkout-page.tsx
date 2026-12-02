"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { createAddress, formatAddress, listAddresses, placeOrder } from "@/features/checkout";
import { errorMessage } from "@/lib/api";
import { formatVnd } from "@/lib/format";
import type { Address, Order, PaymentResult } from "@/lib/types";
import { CheckoutHeader } from "@/components/store/chrome";
import { useToast } from "@/components/store/feedback";
import { RequireAuth } from "@/features/auth/guard";
import { useCart } from "@/features/cart/cart-store";
import { Icon, accentBtn, primaryBtn } from "@/components/store/ui";

export function CheckoutPage() {
  return (
    <RequireAuth>
      <CheckoutBody />
    </RequireAuth>
  );
}

function CheckoutBody() {
  const { cart, reload } = useCart();
  const { notify } = useToast();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressId, setAddressId] = useState("");
  const [method, setMethod] = useState<"VIETQR" | "COD">("VIETQR");
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ order: Order; payment: PaymentResult } | null>(null);
  const [form, setForm] = useState({ fullName: "", phone: "", line1: "", district: "", city: "TP. Hồ Chí Minh" });

  useEffect(() => {
    void listAddresses()
      .then((rows) => {
        setAddresses(rows);
        const preferred = rows.find((item) => item.isDefault) ?? rows[0];
        if (preferred) setAddressId(preferred.id);
      })
      .catch((error) => notify(errorMessage(error)));
  }, [notify]);

  const selected = addresses.find((item) => item.id === addressId);

  async function saveAddress(event: FormEvent) {
    event.preventDefault();
    try {
      const created = await createAddress({ ...form, isDefault: addresses.length === 0 });
      const rows = await listAddresses();
      setAddresses(rows);
      setAddressId(created.id);
      notify("Đã lưu địa chỉ");
    } catch (error) {
      notify(errorMessage(error));
    }
  }

  async function submit() {
    if (!selected) {
      notify("Chọn hoặc tạo địa chỉ nhận hàng");
      return;
    }
    setPending(true);
    try {
      const placed = await placeOrder({
        idempotencyKey,
        shippingName: selected.fullName,
        shippingPhone: selected.phone,
        shippingAddress: formatAddress(selected),
        method,
      });
      setResult(placed);
      await reload();
    } catch (error) {
      notify(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  if (result) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <CheckoutHeader />
        <main className="max-w-3xl mx-auto px-4 py-10">
          <section className="bg-card border border-border rounded-xl p-6 flex flex-col gap-4">
            <h1 className="font-headline text-headline-lg">Đặt hàng thành công</h1>
            <p className="font-title text-title-lg tabular-nums">Mã đơn {result.order.orderCode}</p>
            <p className="font-body text-body-md text-muted-foreground">Tổng {formatVnd(result.order.total)} • {result.payment.payment.method}</p>
            {result.payment.vietqr ? (
              <div className="rounded-lg bg-surface-container-low border border-border p-4 flex flex-col gap-1">
                <p className="font-label text-label-md">Chuyển khoản VietQR</p>
                <p className="font-body text-body-md">{result.payment.vietqr.bank} • {result.payment.vietqr.accountNumber}</p>
                <p className="font-body text-body-md">{result.payment.vietqr.accountName}</p>
                <p className="font-headline text-headline-sm tabular-nums">{formatVnd(result.payment.vietqr.amount)}</p>
                <p className="font-body text-body-md">Nội dung: {result.payment.vietqr.content}</p>
              </div>
            ) : (
              <p className="font-body text-body-md">Đơn COD đã được ghi nhận. Bạn thanh toán khi nhận máy.</p>
            )}
            <Link href="/account" className={`self-start px-4 py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
              Xem đơn hàng
            </Link>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <CheckoutHeader />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
        {cart.items.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-8">
            <p className="font-body text-body-md text-muted-foreground">Giỏ hàng trống, chưa thể thanh toán.</p>
            <Link href="/products" className={`inline-flex mt-4 px-4 py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
              Chọn thiết bị
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <section className="bg-card border border-border rounded-xl p-6 flex flex-col gap-3">
                <h1 className="font-headline text-headline-md">1. Địa chỉ nhận hàng</h1>
                {addresses.map((address) => (
                  <label key={address.id} className="flex gap-3 p-3 rounded-lg border border-border cursor-pointer">
                    <input type="radio" name="address" checked={addressId === address.id} onChange={() => setAddressId(address.id)} />
                    <span>
                      <span className="font-label text-label-md block">{address.fullName} • {address.phone}</span>
                      <span className="font-body text-body-sm text-muted-foreground">{formatAddress(address)}</span>
                    </span>
                  </label>
                ))}
                <form onSubmit={saveAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <input required placeholder="Họ và tên" value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} className="rounded-md border border-border px-3 py-2 font-body text-body-md" />
                  <input required placeholder="Số điện thoại" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="rounded-md border border-border px-3 py-2 font-body text-body-md" />
                  <input required placeholder="Địa chỉ" value={form.line1} onChange={(event) => setForm({ ...form, line1: event.target.value })} className="sm:col-span-2 rounded-md border border-border px-3 py-2 font-body text-body-md" />
                  <input placeholder="Quận / huyện" value={form.district} onChange={(event) => setForm({ ...form, district: event.target.value })} className="rounded-md border border-border px-3 py-2 font-body text-body-md" />
                  <input required placeholder="Tỉnh / thành" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} className="rounded-md border border-border px-3 py-2 font-body text-body-md" />
                  <button type="submit" className={`sm:col-span-2 py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
                    Lưu địa chỉ
                  </button>
                </form>
              </section>
              <section className="bg-card border border-border rounded-xl p-6 flex flex-col gap-3">
                <h2 className="font-headline text-headline-md">2. Thanh toán</h2>
                {([
                  ["VIETQR", "qr_code_2", "Chuyển khoản VietQR"],
                  ["COD", "payments", "Thanh toán khi nhận hàng"],
                ] as const).map(([id, icon, title]) => (
                  <label key={id} className="flex items-center gap-3 p-3 rounded-lg border border-border cursor-pointer">
                    <input type="radio" name="pay" checked={method === id} onChange={() => setMethod(id)} />
                    <Icon name={icon} className="text-[22px]" />
                    <span className="font-label text-label-md">{title}</span>
                  </label>
                ))}
              </section>
            </div>
            <aside className="lg:col-span-5 bg-card border border-border rounded-xl p-6 flex flex-col gap-3">
              {cart.items.map((item) => (
                <p key={item.id} className="font-body text-body-sm flex justify-between gap-3">
                  <span>{item.variant.product.name} × {item.quantity}</span>
                  <span className="tabular-nums">{formatVnd(item.variant.price * item.quantity)}</span>
                </p>
              ))}
              <p className="font-headline text-headline-md tabular-nums">{formatVnd(cart.subtotal)}</p>
              <button type="button" disabled={pending} onClick={() => void submit()} className={`py-3 rounded-md font-label text-label-lg disabled:opacity-60 ${accentBtn}`}>
                {pending ? "Đang đặt hàng..." : method === "VIETQR" ? "Đặt hàng & tạo VietQR" : "Đặt hàng COD"}
              </button>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
