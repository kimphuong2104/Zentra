"use client";

import Link from "next/link";
import { errorMessage } from "@/lib/api";
import { formatVnd } from "@/lib/format";
import { CartHeader } from "@/components/store/chrome";
import { ProductImage, useToast } from "@/components/store/feedback";
import { useCart } from "@/features/cart/cart-store";
import { primaryBtn } from "@/components/store/ui";
import { RequireAuth } from "@/features/auth/guard";

export function CartPage() {
  return (
    <RequireAuth>
      <CartBody />
    </RequireAuth>
  );
}

function CartBody() {
  const { cart, loading, setQuantity, removeItem } = useCart();
  const { notify } = useToast();

  async function change(id: string, quantity: number, stock: number) {
    if (quantity > stock) {
      notify("Số lượng vượt quá tồn kho");
      return;
    }
    try {
      if (quantity < 1) await removeItem(id);
      else await setQuantity(id, quantity);
    } catch (error) {
      notify(errorMessage(error));
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <CartHeader />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
        {loading ? <p className="font-body text-body-md text-muted-foreground">Đang tải giỏ hàng...</p> : null}
        {!loading && cart.items.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-8">
            <p className="font-body text-body-md text-muted-foreground">Giỏ hàng đang trống.</p>
            <Link href="/products" className={`inline-flex mt-4 px-4 py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
              Chọn thiết bị
            </Link>
          </div>
        ) : null}
        {cart.items.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-8 flex flex-col gap-4">
              {cart.items.map((item) => (
                <article key={item.id} className="bg-card border border-border rounded-xl p-4 flex gap-4">
                  <ProductImage src={item.variant.product.images[0]?.url} alt={item.variant.product.name} className="w-28 h-28 object-cover rounded-md shrink-0" />
                  <div className="flex-1 flex flex-col gap-2">
                    <Link href={`/products/${item.variant.product.slug}`} className="font-title text-title-lg text-foreground">
                      {item.variant.product.name}
                    </Link>
                    <p className="font-body text-body-sm text-muted-foreground">{item.variant.name} • SKU {item.variant.sku}</p>
                    <p className="font-headline text-headline-sm text-on-accent-container tabular-nums">{formatVnd(item.variant.price)}</p>
                    <div className="flex items-center gap-3">
                      <button type="button" className="w-8 h-8 rounded-md border border-border cursor-pointer" onClick={() => void change(item.id, item.quantity - 1, item.variant.stock)}>
                        −
                      </button>
                      <span className="tabular-nums font-label text-label-md">{item.quantity}</span>
                      <button type="button" className="w-8 h-8 rounded-md border border-border cursor-pointer" onClick={() => void change(item.id, item.quantity + 1, item.variant.stock)}>
                        +
                      </button>
                      <button type="button" className="font-label text-label-sm text-destructive cursor-pointer" onClick={() => void removeItem(item.id).catch((error) => notify(errorMessage(error)))}>
                        Xóa
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </section>
            <aside className="lg:col-span-4 bg-card border border-border rounded-xl p-5 flex flex-col gap-3">
              <h2 className="font-headline text-headline-sm">Tạm tính</h2>
              <p className="font-headline text-headline-md tabular-nums">{formatVnd(cart.subtotal)}</p>
              <p className="font-body text-body-sm text-muted-foreground">{cart.count} sản phẩm</p>
              <Link href="/checkout" className={`text-center py-3 rounded-md font-label text-label-lg ${primaryBtn}`}>
                Thanh toán
              </Link>
            </aside>
          </div>
        ) : null}
      </main>
    </div>
  );
}
