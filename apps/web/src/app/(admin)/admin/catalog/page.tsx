import type { Metadata } from "next";
import { AdminCatalog } from "@/components/admin/catalog";

export const metadata: Metadata = { title: "Admin: Danh mục & khuyến mãi" };

export default function Page() {
  return <AdminCatalog />;
}
