import type { Metadata } from "next";
import { AdminOverview } from "@/components/admin/overview";

export const metadata: Metadata = { title: "Admin: Tổng quan hệ thống" };

export default function Page() {
  return <AdminOverview />;
}
