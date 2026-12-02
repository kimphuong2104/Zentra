import type { Metadata } from "next";
import { AdminOrders } from "@/components/admin/orders";

export const metadata: Metadata = { title: "Admin: Quản lý đơn hàng" };

export default function Page() {
  return <AdminOrders />;
}
