import type { Metadata } from "next";
import { LoginPage } from "@/components/store/login-page";

export const metadata: Metadata = { title: "Đăng nhập & Đăng ký" };

export default function Page() {
  return <LoginPage />;
}
