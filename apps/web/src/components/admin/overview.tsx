"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { formatVnd } from "@/lib/format";
import type { Order, ProductList } from "@/lib/types";
import { Icon, accentBtn } from "@/components/store/ui";

export function AdminOverview() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [productTotal, setProductTotal] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api<Order[]>("/orders/manage"), api<ProductList>("/products/manage?limit=1")])
      .then(([orderRows, products]) => {
        setOrders(orderRows);
        setProductTotal(products.meta.total);
      })
      .catch((reason) => setError(errorMessage(reason)));
  }, []);

  const revenue = orders.filter((order) => order.status !== "CANCELLED").reduce((sum, order) => sum + order.total, 0);
  const pending = orders.filter((order) => order.status === "PENDING" || order.status === "CONFIRMED" || order.status === "PACKING").length;

  return (
    <main className="flex-1 p-6 lg:p-8 flex flex-col gap-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg">Tổng quan vận hành</h1>
          <p className="font-body text-body-md text-muted-foreground">Số liệu lấy từ đơn hàng và danh mục hiện có</p>
        </div>
        <Link href="/admin/products" className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-md font-label text-label-md ${accentBtn}`}>
          <Icon name="add" className="text-[18px]" /> Nhập thiết bị mới
        </Link>
      </header>
      {error ? <p className="font-body text-body-md text-destructive">{error}</p> : null}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <article className="bg-card border border-border rounded-xl p-5">
          <span className="font-label text-label-md text-muted-foreground">Giá trị đơn chưa hủy</span>
          <p className="font-headline text-headline-lg tabular-nums">{formatVnd(revenue)}</p>
        </article>
        <article className="bg-card border border-border rounded-xl p-5">
          <span className="font-label text-label-md text-muted-foreground">Đơn cần xử lý</span>
          <p className="font-headline text-headline-lg tabular-nums">{pending}</p>
        </article>
        <article className="bg-card border border-border rounded-xl p-5">
          <span className="font-label text-label-md text-muted-foreground">Sản phẩm trong danh mục</span>
          <p className="font-headline text-headline-lg tabular-nums">{productTotal}</p>
        </article>
      </section>
    </main>
  );
}