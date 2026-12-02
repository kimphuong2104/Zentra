import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginPage } from "@/components/store/login-page";

export const metadata: Metadata = { title: "Đăng nhập & Đăng ký" };

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background p-8 font-body text-body-md">Đang mở trang đăng nhập...</div>}>
      <LoginPage />
    </Suspense>
  );
}
