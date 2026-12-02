"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RequireAuth } from "@/features/auth/guard";
import { Icon } from "@/components/store/ui";

const LINKS = [
  { href: "/admin", label: "Tổng quan (/admin)", icon: "dashboard" },
  { href: "/admin/products", label: "Sản phẩm & Biến thể", icon: "inventory_2" },
  { href: "/admin/orders", label: "Quản lý đơn hàng", icon: "local_shipping" },
  { href: "/admin/catalog", label: "Danh mục & Khuyến mãi", icon: "sell" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <RequireAuth role="ADMIN">
    <div className="min-h-screen flex flex-col lg:flex-row bg-background text-foreground">
      <aside className="w-full lg:w-64 bg-card border-b lg:border-b-0 lg:border-r border-border p-5 flex flex-col justify-between gap-6 shrink-0">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center">
              <Icon name="admin_panel_settings" className="text-[24px]" />
            </div>
            <div>
              <span className="font-headline text-headline-sm text-foreground block leading-none">SmartAdmin</span>
              <span className="font-label text-label-sm text-muted-foreground">VẬN HÀNH HỆ THỐNG</span>
            </div>
          </div>
          <nav className="flex flex-col gap-1.5">
            {LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md font-label text-label-md cursor-pointer ${active ? "bg-primary text-on-primary" : "text-foreground hover:bg-surface-container-low"}`}
                >
                  <Icon name={link.icon} className="text-[20px]" /> {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <Link href="/" className="flex items-center gap-2 px-3.5 py-2.5 rounded-md border border-border bg-surface-container-low font-label text-label-md text-foreground hover:bg-primary-container cursor-pointer">
          <Icon name="storefront" className="text-[18px]" /> Xem Storefront
        </Link>
      </aside>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
    </RequireAuth>
  );
}
