"use client";

import { useMemo, useState } from "react";
import { formatVnd } from "@/lib/format";
import { primaryBtn } from "@/components/store/ui";

type Order = {
  id: string;
  customer: string;
  phone: string;
  pay: "VietQR" | "COD";
  ship: "imei" | "shipping" | "done";
  total: number;
  status: string;
  address: string;
};

const ORDERS: Order[] = [
  { id: "SD-2026-8842", customer: "Nguyễn Minh Tuấn", phone: "0908 456 789", pay: "VietQR", ship: "imei", total: 60980000, status: "Chờ gán IMEI", address: "128 Nguyễn Huệ, Q.1, TP.HCM • Giao hỏa tốc 2h" },
  { id: "SD-2026-8841", customer: "Trần Quốc Bảo", phone: "0912 338 441", pay: "COD", ship: "shipping", total: 31990000, status: "Đang giao", address: "25 Lê Lợi, Q.1, TP.HCM • GHN-89214" },
];

export function AdminOrders() {
  const [pay, setPay] = useState("Thanh toán: Tất cả");
  const [ship, setShip] = useState("Giao vận: Tất cả");
  const [selected, setSelected] = useState(ORDERS[0].id);
  const [serials, setSerials] = useState({ mac: "C02ZN1X9MD6R", pods: "H04LM992P10K", tracking: "AHA-992014" });
  const [approved, setApproved] = useState<string | null>(null);

  const visible = useMemo(
    () =>
      ORDERS.filter((order) => {
        const payOk = pay === "Thanh toán: Tất cả" || (pay.includes("VietQR") ? order.pay === "VietQR" : order.pay === "COD");
        const shipOk =
          ship === "Giao vận: Tất cả" ||
          (ship.includes("IMEI") ? order.ship === "imei" : ship.includes("hỏa tốc") ? order.ship === "shipping" : order.ship === "done");
        return payOk && shipOk;
      }),
    [pay, ship],
  );
  const current = ORDERS.find((order) => order.id === selected) ?? visible[0];

  return (
    <main className="flex-1 p-6 lg:p-8 flex flex-col gap-6">
      <header>
        <h1 className="font-headline text-headline-lg text-foreground">Quản lý đơn hàng & Xuất kho IMEI</h1>
        <p className="font-body text-body-md text-muted-foreground">Lọc theo trạng thái thanh toán, duyệt đơn và gán mã IMEI/Serial từng thiết bị</p>
      </header>
      <div className="bg-card border border-border rounded-xl p-4 flex flex-wrap items-center gap-3">
        <select value={pay} onChange={(event) => setPay(event.target.value)} className="rounded-md bg-surface-container-low border border-border px-3 py-2 font-body text-body-md">
          <option>Thanh toán: Tất cả</option>
          <option>Đã thanh toán VietQR</option>
          <option>COD chưa thu tiền</option>
        </select>
        <select value={ship} onChange={(event) => setShip(event.target.value)} className="rounded-md bg-surface-container-low border border-border px-3 py-2 font-body text-body-md">
          <option>Giao vận: Tất cả</option>
          <option>Chờ duyệt & Gán IMEI</option>
          <option>Đang giao hỏa tốc</option>
          <option>Hoàn thành</option>
        </select>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 bg-card border border-border rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-surface-container-low border-b border-border font-label text-label-md text-muted-foreground">
                <th className="p-4">Mã đơn</th>
                <th className="p-4">Khách hàng</th>
                <th className="p-4">Thanh toán</th>
                <th className="p-4">Tổng tiền</th>
                <th className="p-4">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border font-body text-body-sm">
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-muted-foreground">Không có đơn khớp bộ lọc.</td>
                </tr>
              ) : (
                visible.map((order) => (
                  <tr key={order.id} onClick={() => setSelected(order.id)} className={`cursor-pointer ${selected === order.id ? "bg-primary-container/30" : "hover:bg-surface-container-low"}`}>
                    <td className="p-4 font-bold tabular-nums">#{order.id}</td>
                    <td className="p-4">{order.customer}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full font-label text-label-sm ${order.pay === "VietQR" ? "bg-primary-container text-on-primary-container" : "bg-surface-container text-foreground"}`}>
                        {order.pay === "VietQR" ? "VietQR Đã nhận" : "COD"}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-on-accent-container tabular-nums">{formatVnd(order.total)}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full font-label text-label-sm ${order.status.includes("IMEI") ? "bg-accent-container text-on-accent-container" : "bg-primary-container text-on-primary-container"}`}>
                        {approved === order.id ? "Đã kích hoạt bảo hành" : order.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
        {current && (
          <section className="xl:col-span-5 bg-card border border-border rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="font-headline text-headline-md text-foreground tabular-nums">Đơn #{current.id}</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm">
                {approved === current.id ? "Đã xuất kho" : "Chờ xuất kho"}
              </span>
            </div>
            <div className="font-body text-body-sm flex flex-col gap-1">
              <span className="font-semibold text-foreground">Khách: {current.customer} • {current.phone}</span>
              <span className="text-muted-foreground">{current.address}</span>
            </div>
            <div className="p-4 rounded-lg bg-surface-container-low border border-border flex flex-col gap-3">
              <span className="font-title text-title-md text-foreground">Gán mã IMEI / Serial xuất kho</span>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-muted-foreground">1. MacBook Pro 14 M4 Pro (24GB/512GB)</span>
                <input value={serials.mac} onChange={(event) => setSerials({ ...serials, mac: event.target.value })} className="rounded-md bg-card border border-border px-3 py-2 font-body text-body-sm tabular-nums" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-muted-foreground">2. Apple AirPods Max USB-C (Sage)</span>
                <input value={serials.pods} onChange={(event) => setSerials({ ...serials, pods: event.target.value })} className="rounded-md bg-card border border-border px-3 py-2 font-body text-body-sm tabular-nums" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-muted-foreground">Mã vận đơn đối tác (GHN / Ahamove)</span>
                <input value={serials.tracking} onChange={(event) => setSerials({ ...serials, tracking: event.target.value })} className="rounded-md bg-card border border-border px-3 py-2 font-body text-body-sm tabular-nums" />
              </label>
            </div>
            <button type="button" onClick={() => setApproved(current.id)} className={`w-full py-3 rounded-md font-label text-label-lg ${primaryBtn}`}>
              {approved === current.id ? `Đã duyệt • ${serials.tracking}` : "Duyệt đơn, Kích hoạt bảo hành & Giao vận"}
            </button>
          </section>
        )}
      </div>
    </main>
  );
}
