import type { Metadata } from "next";
import { AdminProducts } from "@/components/admin/products";

export const metadata: Metadata = { title: "Admin: Quản lý sản phẩm" };

export default function Page() {
  return <AdminProducts />;
}
