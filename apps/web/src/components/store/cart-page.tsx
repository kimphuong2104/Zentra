"use client";

import Link from "next/link";
import { useState } from "react";
import { VOUCHER_CODE } from "@/lib/catalog";
import { formatVnd } from "@/lib/format";
import { CartHeader } from "@/components/store/chrome";
import { useCart } from "@/components/store/cart-context";
import { Icon, accentBtn, primaryBtn } from "@/components/store/ui";

export function CartPage() {
  const cart = useCart();
  const [code, setCode] = useState(cart.voucher ?? "");
  const [message, setMessage] = useState<"applied" | "invalid" | "cleared" | null>(cart.voucher ? "applied" : null);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <CartHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {cart.lines.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-8 flex flex-col gap-3">
            <h2 className="font-headline text-headline-md text-foreground">Giỏ hàng đang trống</h2>
            <p className="font-body text-body-md text-muted-foreground">Thêm laptop, điện thoại hoặc phụ kiện để tiếp tục thanh toán.</p>
            <Link href="/products" className={`self-start px-5 py-2.5 rounded-md font-label text-label-md ${primaryBtn}`}>
              Tiếp tục mua sắm
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <section className="lg:col-span-8 flex flex-col gap-4">
              {cart.lines.map((line) => (
                <article key={line.lineId} className="bg-card border border-border rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5">
                  <img src={line.image} alt="" className="w-24 h-24 rounded-md object-cover border border-border bg-surface-container-low shrink-0" />
                  <div className="flex-1 flex flex-col gap-2 w-full">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="font-title text-title-lg text-foreground">{line.name}</h2>
                        <span className="font-body text-body-sm text-muted-foreground">SKU: {line.sku}{line.note ? ` • ${line.note}` : ""}</span>
                      </div>
                      <button type="button" aria-label="Xóa sản phẩm" onClick={() => cart.removeLine(line.lineId)} className="text-muted-foreground hover:text-destructive cursor-pointer">
                        <Icon name="delete" className="text-[20px]" />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {line.variants && line.variants.length > 1 ? (
                        <select
                          value={line.sku}
                          onChange={(event) => cart.setVariant(line.lineId, event.target.value)}
                          className="rounded-md bg-surface-container-low border border-border font-body text-body-sm py-1.5 px-3"
                        >
                          {line.variants.map((variant) => (
                            <option key={variant.sku} value={variant.sku}>
                              {variant.label}
                              {variant.price !== line.variants![0].price ? ` (+${formatVnd(variant.price - line.variants![0].price)})` : ""}
                            </option>
                          ))}
                        </select>
                      ) : null}
                      {line.colors && line.colors.length > 0 && (
                        <select value={line.color} onChange={(event) => cart.setColor(line.lineId, event.target.value)} className="rounded-md bg-surface-container-low border border-border font-body text-body-sm py-1.5 px-3">
                          {line.colors.map((color) => (
                            <option key={color}>{color}</option>
                          ))}
                        </select>
                      )}
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center border border-border rounded-md bg-surface-container-low">
                        <button type="button" aria-label="Giảm số lượng" onClick={() => cart.setQty(line.lineId, line.qty - 1)} className="px-3 py-1 font-label text-label-lg cursor-pointer">
                          -
                        </button>
                        <span className="px-3 py-1 font-label text-label-md tabular-nums">{line.qty}</span>
                        <button type="button" aria-label="Tăng số lượng" onClick={() => cart.setQty(line.lineId, line.qty + 1)} className="px-3 py-1 font-label text-label-lg cursor-pointer">
                          +
                        </button>
                      </div>
                      <span className="font-headline text-headline-sm text-on-accent-container tabular-nums">{formatVnd(line.unitPrice * line.qty)}</span>
                    </div>
                  </div>
                </article>
              ))}
            </section>
            <aside className="lg:col-span-4 bg-card border border-border rounded-xl p-6 flex flex-col gap-5 lg:sticky lg:top-24">
              <h2 className="font-headline text-headline-md text-foreground">Tóm tắt đơn hàng</h2>
              <div className="flex flex-col gap-2">
                <label className="font-label text-label-md text-foreground" htmlFor="voucher">
                  Mã giảm giá (Voucher)
                </label>
                <div className="flex gap-2">
                  <input
                    id="voucher"
                    type="text"
                    value={code}
                    onChange={(event) => setCode(event.target.value)}
                    placeholder="Nhập mã ưu đãi..."
                    className="flex-1 px-3 py-2 rounded-md bg-surface-container-low border border-border font-body text-body-md focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <button
                    type="button"
                    className={`px-4 py-2 rounded-md font-label text-label-md ${primaryBtn}`}
                    onClick={() => setMessage(cart.applyVoucher(code))}
                  >
                    Áp dụng
                  </button>
                </div>
                {message === "applied" && (
                  <span className="font-body text-body-sm text-foreground flex items-center gap-1">
                    <Icon name="check_circle" className="text-[16px]" /> Đã áp dụng {VOUCHER_CODE} ({formatVnd(-cart.discount)})
                  </span>
                )}
                {message === "invalid" && <span className="font-body text-body-sm text-destructive">Mã không hợp lệ. Thử {VOUCHER_CODE}.</span>}
                {message === "cleared" && <span className="font-body text-body-sm text-muted-foreground">Đã gỡ mã giảm giá.</span>}
              </div>
              <div className="flex flex-col gap-2.5 pt-4 border-t border-border font-body text-body-md">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tạm tính ({cart.count} sản phẩm)</span>
                  <span className="tabular-nums font-semibold">{formatVnd(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Giảm giá Voucher</span>
                  <span className="tabular-nums text-foreground font-semibold">{cart.discount ? formatVnd(-cart.discount) : formatVnd(0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phí vận chuyển hỏa tốc</span>
                  <span className="font-semibold text-foreground">Miễn phí</span>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-border">
                  <span className="font-title text-title-lg text-foreground">Tổng thanh toán</span>
                  <span className="font-headline text-headline-lg text-on-accent-container tabular-nums">{formatVnd(cart.total)}</span>
                </div>
              </div>
              <Link href="/checkout" className={`w-full text-center py-3.5 px-6 rounded-md font-label text-label-lg ${accentBtn}`}>
                Tiến hành thanh toán
              </Link>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
