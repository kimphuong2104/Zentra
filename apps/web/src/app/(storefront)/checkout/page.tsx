import type { Metadata } from "next";
import { CheckoutPage } from "@/components/store/checkout-page";

export const metadata: Metadata = { title: "Thanh toán" };

export default function Page() {
  return <CheckoutPage />;
}
