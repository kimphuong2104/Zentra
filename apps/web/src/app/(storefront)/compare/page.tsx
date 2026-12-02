import type { Metadata } from "next";
import { ComparePage } from "@/components/store/compare-page";

export const metadata: Metadata = { title: "So sánh cấu hình" };

export default function Page() {
  return <ComparePage />;
}
