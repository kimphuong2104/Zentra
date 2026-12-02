import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/store/feedback";
import { CartProvider } from "@/features/cart/cart-store";
import { AuthProvider } from "@/stores/auth-store";

export const metadata: Metadata = {
  title: {
    default: "Trang chủ — Smart Devices",
    template: "%s — Smart Devices",
  },
  description: "Đại lý ủy quyền chính hãng Apple, Samsung, ASUS và Lenovo.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="bg-background text-foreground font-body antialiased">
        <ToastProvider>
          <AuthProvider>
            <CartProvider>{children}</CartProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
