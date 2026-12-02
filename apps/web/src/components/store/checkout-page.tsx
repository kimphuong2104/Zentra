"use client";

import Link from "next/link";
import { useState } from "react";
import { formatVnd } from "@/lib/format";
import { CheckoutHeader } from "@/components/store/chrome";
import { useCart } from "@/components/store/cart-context";
import { Icon, accentBtn, primaryBtn } from "@/components/store/ui";

const SHIPPING = [
  { id: "express", title: "Giao hỏa tốc 2 giờ (Nội thành)", text: "Kỹ thuật viên hỗ trợ cài đặt & kiểm tra ngoại quan tại chỗ" },
  { id: "standard", title: "Chuyển phát nhanh tiêu chuẩn (1–2 ngày)", text: "Đóng gói chống sốc 3 lớp, bảo hiểm 100% giá trị máy" },
];

const PAYMENTS = [
  { id: "vietqr", icon: "qr_code_2", title: "Chuyển khoản VietQR Tự động (Xác nhận tức thì)", text: "Quét mã QR ngân hàng, hệ thống tự động đối soát trong 5 giây" },
  { id: "cod", icon: "payments", title: "Thanh toán khi nhận hàng (COD)", text: "Kiểm tra seal hộp trước khi thanh toán" },
  { id: "card", icon: "credit_card", title: "Thẻ tín dụng / Ví MoMo / ZaloPay", text: "Hỗ trợ trả góp 0% lãi suất qua thẻ Visa/Mastercard" },
];

export function CheckoutPage() {
  const cart = useCart();
  const [name, setName] = useState("Nguyễn Minh Tuấn");
  const [phone, setPhone] = useState("0908 456 789");
  const [address, setAddress] = useState("128 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh");
  const [shipping, setShipping] = useState("express");
  const [payment, setPayment] = useState("vietqr");
  const [placed, setPlaced] = useState(false);
  const [error, setError] = useState("");

  const action =
    payment === "vietqr"
      ? `Đặt hàng & Tạo mã VietQR (${formatVnd(cart.total)})`
      : payment === "cod"
        ? `Đặt hàng COD (${formatVnd(cart.total)})`
        : `Đặt hàng bằng thẻ / ví (${formatVnd(cart.total)})`;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <CheckoutHeader />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
        {cart.lines.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-8">
            <p className="font-body text-body-md text-muted-foreground">Giỏ hàng trống, chưa thể thanh toán.</p>
            <Link href="/products" className={`inline-flex mt-4 px-4 py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
              Chọn thiết bị
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <section className="bg-card border border-border rounded-xl p-6 flex flex-col gap-4">
                <h1 className="font-headline text-headline-md text-foreground">1. Địa chỉ nhận hàng</h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-foreground">Họ và tên</span>
                    <input value={name} onChange={(event) => setName(event.target.value)} className="rounded-md bg-surface-container-low border border-border px-3.5 py-2.5 font-body text-body-md" />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-foreground">Số điện thoại</span>
                    <input value={phone} onChange={(event) => setPhone(event.target.value)} className="rounded-md bg-surface-container-low border border-border px-3.5 py-2.5 font-body text-body-md tabular-nums" />
                  </label>
                </div>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-foreground">Địa chỉ chi tiết</span>
                  <input value={address} onChange={(event) => setAddress(event.target.value)} className="rounded-md bg-surface-container-low border border-border px-3.5 py-2.5 font-body text-body-md" />
                </label>
                {error && <p className="font-body text-body-sm text-destructive">{error}</p>}
              </section>

              <section className="bg-card border border-border rounded-xl p-6 flex flex-col gap-3">
                <h2 className="font-headline text-headline-md text-foreground">2. Phương thức vận chuyển</h2>
                {SHIPPING.map((item) => (
                  <label key={item.id} className={`flex items-center justify-between gap-3 p-4 rounded-lg cursor-pointer ${shipping === item.id ? "border-2 border-primary bg-primary-container/40" : "border border-border bg-surface-container-low"}`}>
                    <div className="flex items-center gap-3">
                      <input type="radio" name="shipping" checked={shipping === item.id} onChange={() => setShipping(item.id)} />
                      <div>
                        <p className="font-title text-title-md text-foreground">{item.title}</p>
                        <p className="font-body text-body-sm text-muted-foreground">{item.text}</p>
                      </div>
                    </div>
                    <span className="font-label text-label-md text-foreground shrink-0">Miễn phí</span>
                  </label>
                ))}
              </section>

              <section className="bg-card border border-border rounded-xl p-6 flex flex-col gap-3">
                <h2 className="font-headline text-headline-md text-foreground">3. Phương thức thanh toán</h2>
                {PAYMENTS.map((item) => (
                  <label key={item.id} className={`flex items-center gap-3 p-4 rounded-lg cursor-pointer ${payment === item.id ? "border-2 border-primary bg-primary-container/40" : "border border-border bg-surface-container-low"}`}>
                    <input type="radio" name="payment" checked={payment === item.id} onChange={() => setPayment(item.id)} />
                    <Icon name={item.icon} className={`text-[24px] ${payment === item.id ? "text-foreground" : "text-muted-foreground"}`} />
                    <div>
                      <p className="font-title text-title-md text-foreground">{item.title}</p>
                      <p className="font-body text-body-sm text-muted-foreground">{item.text}</p>
                    </div>
                  </label>
                ))}
              </section>
            </div>

            <aside className="lg:col-span-5 bg-card border border-border rounded-xl p-6 flex flex-col gap-4 lg:sticky lg:top-6">
              <h2 className="font-headline text-headline-md text-foreground">Đơn hàng ({cart.count} sản phẩm)</h2>
              <div className="flex flex-col gap-3 border-b border-border pb-4 font-body text-body-sm">
                {cart.lines.map((line) => (
                  <div key={line.lineId} className="flex justify-between gap-2">
                    <span>
                      {line.qty}x {line.name} ({line.variantLabel})
                    </span>
                    <span className="tabular-nums font-semibold shrink-0">{formatVnd(line.unitPrice * line.qty)}</span>
                  </div>
                ))}
                {cart.discount > 0 && (
                  <div className="flex justify-between gap-2 text-foreground">
                    <span>Voucher TECH2026</span>
                    <span className="tabular-nums font-semibold">{formatVnd(-cart.discount)}</span>
                  </div>
                )}
              </div>
              <div className="flex justify-between items-baseline">
                <span className="font-title text-title-lg text-foreground">Tổng thanh toán</span>
                <span className="font-headline text-headline-lg text-on-accent-container tabular-nums">{formatVnd(cart.total)}</span>
              </div>
              <button
                type="button"
                className={`w-full py-3.5 px-6 rounded-md font-label text-label-lg ${accentBtn}`}
                onClick={() => {
                  if (!name.trim() || !phone.trim() || !address.trim()) {
                    setError("Điền đủ họ tên, số điện thoại và địa chỉ trước khi đặt hàng.");
                    return;
                  }
                  setError("");
                  setPlaced(true);
                }}
              >
                {action}
              </button>
            </aside>
          </div>
        )}
      </main>

      {placed && (
        <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-card border border-border rounded-xl max-w-md w-full p-6 flex flex-col items-center text-center gap-4 shadow-2xl">
            <div className="w-14 h-14 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
              <Icon name="check_circle" className="text-[32px]" />
            </div>
            <div>
              <h3 className="font-headline text-headline-md text-foreground">Đặt hàng thành công!</h3>
              <p className="font-body text-body-md text-muted-foreground mt-1">
                Mã đơn hàng: <strong className="text-foreground tabular-nums">#SD-2026-8842</strong>
              </p>
              <p className="font-body text-body-sm text-muted-foreground mt-1">{name} • {phone}</p>
            </div>
            <div className="w-full bg-surface-container-low border border-border rounded-lg p-4 flex flex-col items-center gap-2">
              {payment === "vietqr" ? (
                <>
                  <span className="font-label text-label-md text-foreground">Quét mã VietQR để hoàn tất thanh toán</span>
                  <div className="w-40 h-40 bg-card border border-border rounded-md flex items-center justify-center">
                    <Icon name="qr_code_2" className="text-[96px] text-foreground" />
                  </div>
                  <span className="font-body text-body-sm text-muted-foreground">
                    Nội dung CK: <strong className="text-foreground">SD20268842</strong>
                  </span>
                </>
              ) : (
                <span className="font-body text-body-md text-foreground">
                  {payment === "cod" ? "Bạn thanh toán khi nhận hàng, sau khi kiểm tra seal hộp." : "Cổng thẻ / ví sẽ gửi liên kết thanh toán tới số điện thoại này."}
                </span>
              )}
              <span className="font-headline text-headline-sm text-on-accent-container tabular-nums">{formatVnd(cart.total)}</span>
            </div>
            <div className="flex w-full gap-3">
              <Link href="/account" className={`flex-1 py-2.5 rounded-md font-label text-label-md ${primaryBtn}`}>
                Theo dõi đơn hàng
              </Link>
              <button type="button" onClick={() => setPlaced(false)} className="px-4 py-2.5 rounded-md border border-border font-label text-label-md cursor-pointer">
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
