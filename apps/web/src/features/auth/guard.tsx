"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { Role } from "@/lib/types";
import { useAuth } from "@/stores/auth-store";

export function RequireAuth({ role, children }: { role?: Role; children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      const next = window.location.pathname + window.location.search;
      router.replace(`/login?next=${encodeURIComponent(next)}`);
      return;
    }
    if (role && user.role !== role) router.replace("/");
  }, [ready, role, router, user]);

  if (!ready || !user || (role && user.role !== role)) {
    return <div className="min-h-screen bg-background p-8 font-body text-body-md text-muted-foreground">Đang kiểm tra phiên đăng nhập...</div>;
  }
  return children;
}
