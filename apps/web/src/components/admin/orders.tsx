"use client";

import { useEffect, useMemo, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { formatVnd } from "@/lib/format";
import { ORDER_STATUS_LABEL, type Order, type OrderStatus, type ProductUnit } from "@/lib/types";
import { listUnits } from "@/features/products/api";
import { useToast } from "@/components/store/feedback";
import { primaryBtn } from "@/components/store/ui";

const STATUSES: OrderStatus[] = ["CONFIRMED", "PACKING", "SHIPPING", "DELIVERED", "CANCELLED"];

export function AdminOrders() {
  const { notify } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState<"" | OrderStatus>("");
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stock, setStock] = useState<Record<string, ProductUnit[]>>({});
  const [picked, setPicked] = useState<Record<string, string[]>>({});

  async function load() {
    setLoading(true);
    try {
      setOrders(await api<Order[]>("/orders/manage"));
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

  const visible = useMemo(() => orders.filter((order) => !status || order.status === status), [orders, status]);
  const current = visible.find((order) => order.id === selectedId) ?? visible[0];

  useEffect(() => {
    if (!current) return;
    void Promise.all(
      current.items.map(async (item) => [item.id, await listUnits(item.variant.id)] as const),
    ).then((rows) => setStock(Object.fromEntries(rows))).catch(() => setStock({}));
  }, [current]);

  async function updateStatus(next: OrderStatus) {
    if (!current) return;
    try {
      await api(`/orders/${current.id}/status`, { method: "PATCH", body: JSON.stringify({ status: next }) });
      notify(`Đã chuyển ${current.orderCode} sang ${ORDER_STATUS_LABEL[next]}`);
      await load();
    } catch (reason) {
      notify(errorMessage(reason));
    }
  }

  async function assign() {
    if (!current) return;
    const assignments = current.items
      .map((item) => ({ orderItemId: item.id, unitIds: picked[item.id] ?? [] }))
      .filter((item) => item.unitIds.length > 0);
    if (!assignments.length) {
      notify("Chọn IMEI/Serial cho từng dòng hàng");
      return;
    }
    try {
      await api(`/orders/${current.id}/units`, { method: "POST", body: JSON.stringify({ assignments }) });
      notify("Đã gán máy xuất kho");
      setPicked({});
      await load();
    } catch (reason) {
      notify(errorMessage(reason));
    }
  }

  function toggleUnit(orderItemId: string, unitId: string, quantity: number) {
    setPicked((currentPicked) => {
      const selected = currentPicked[orderItemId] ?? [];
      const next = selected.includes(unitId) ? selected.filter((id) => id !== unitId) : selected.length >= quantity ? selected : [...selected, unitId];
      return { ...currentPicked, [orderItemId]: next };
    });
  }

  return (
    <main className="flex-1 p-6 lg:p-8 flex flex-col gap-6">
      <header>
        <h1 className="font-headline text-headline-lg">Quản lý đơn hàng</h1>
        <p className="font-body text-body-md text-muted-foreground">Cập nhật trạng thái và gán IMEI/Serial khi đóng gói</p>
      </header>
      <select value={status} onChange={(event) => setStatus(event.target.value as "" | OrderStatus)} className="self-start rounded-md border border-border px-3 py-2 font-body text-body-md">
        <option value="">Mọi trạng thái</option>
        {(["PENDING", ...STATUSES] as OrderStatus[]).map((item) => (
          <option key={item} value={item}>{ORDER_STATUS_LABEL[item]}</option>
        ))}
      </select>
      {loading ? <p className="font-body text-body-md text-muted-foreground">Đang tải đơn hàng...</p> : null}
      {error ? <p className="font-body text-body-md text-destructive">{error}</p> : null}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 bg-card border border-border rounded-xl overflow-x-auto">
          <table className="w-full min-w-[680px] text-left">
            <thead>
              <tr className="bg-surface-container-low border-b border-border font-label text-label-md text-muted-foreground">
                <th className="p-4">Mã đơn</th>
                <th className="p-4">Khách</th>
                <th className="p-4">Thanh toán</th>
                <th className="p-4">Tổng</th>
                <th className="p-4">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border font-body text-body-sm">
              {visible.length === 0 && !loading ? (
                <tr>
                  <td colSpan={5} className="p-4 text-muted-foreground">Không có đơn khớp bộ lọc.</td>
                </tr>
              ) : null}
              {visible.map((order) => (
                <tr key={order.id} onClick={() => setSelectedId(order.id)} className={`cursor-pointer ${current?.id === order.id ? "bg-primary-container" : ""}`}>
                  <td className="p-4 tabular-nums">{order.orderCode}</td>
                  <td className="p-4">{order.user?.fullName ?? order.shippingName}<br />{order.shippingPhone}</td>
                  <td className="p-4">{order.payment?.method ?? "Chưa tạo"} • {order.payment?.status ?? "—"}</td>
                  <td className="p-4 tabular-nums">{formatVnd(order.total)}</td>
                  <td className="p-4">{ORDER_STATUS_LABEL[order.status]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        {current ? (
          <aside className="xl:col-span-5 bg-card border border-border rounded-xl p-5 flex flex-col gap-4">
            <h2 className="font-headline text-headline-sm tabular-nums">{current.orderCode}</h2>
            <p className="font-body text-body-sm text-muted-foreground">{current.shippingAddress}</p>
            <div className="flex flex-wrap gap-2">
              {STATUSES.map((item) => (
                <button key={item} type="button" onClick={() => void updateStatus(item)} className={`px-3 py-1.5 rounded-md font-label text-label-sm cursor-pointer ${current.status === item ? "bg-primary text-on-primary" : "border border-border"}`}>
                  {ORDER_STATUS_LABEL[item]}
                </button>
              ))}
            </div>
            {current.items.map((item) => (
              <div key={item.id} className="border-t border-border pt-3">
                <p className="font-label text-label-md">{item.productName} • {item.sku} × {item.quantity}</p>
                {(stock[item.id] ?? []).map((unit) => (
                  <label key={unit.id} className="flex items-center gap-2 font-body text-body-sm mt-1 cursor-pointer">
                    <input type="checkbox" checked={(picked[item.id] ?? []).includes(unit.id)} onChange={() => toggleUnit(item.id, unit.id, item.quantity)} />
                    {unit.imei ?? unit.serialNumber}
                  </label>
                ))}
                {item.units.length > 0 ? <p className="font-body text-body-sm text-muted-foreground mt-1">Đã gán: {item.units.map((unit) => unit.imei ?? unit.serialNumber).join(", ")}</p> : null}
              </div>
            ))}
            <button type="button" onClick={() => void assign()} className={`py-2 rounded-md font-label text-label-md ${primaryBtn}`}>
              Gán IMEI/Serial xuất kho
            </button>
          </aside>
        ) : null}
      </div>
    </main>
  );
}
