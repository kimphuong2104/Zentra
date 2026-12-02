import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductsPage } from "@/components/store/products-page";

export const metadata: Metadata = { title: "Danh sách sản phẩm" };

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background p-8 font-body text-body-md text-muted-foreground">Đang tải danh sách thiết bị...</div>}>
      <ProductsPage />
    </Suspense>
  );
}
