import type { Metadata } from "next";
import { AccountPage } from "@/components/store/account-page";

export const metadata: Metadata = { title: "Tài khoản cá nhân" };

export default function Page() {
  return <AccountPage />;
}
