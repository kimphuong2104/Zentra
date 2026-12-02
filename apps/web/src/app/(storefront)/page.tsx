import type { Metadata } from "next";
import { HomePage } from "@/components/store/home-page";

export const metadata: Metadata = { title: "Trang chủ" };

export default function Page() {
  return <HomePage />;
}
