"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Icon, accentBtn, primaryBtn } from "@/components/store/ui";

export function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [forgot, setForgot] = useState(false);

  function goAccount(event: FormEvent) {
    event.preventDefault();
    router.push("/account");
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background">
      <div className="w-full max-w-md bg-card border border-border rounded-xl shadow-lg p-8 flex flex-col gap-6">
        <div className="flex flex-col items-center text-center gap-2">
          <Link href="/" className="w-12 h-12 rounded-lg bg-primary text-on-primary flex items-center justify-center">
            <Icon name="devices" className="text-[28px]" />
          </Link>
          <h1 className="font-headline text-headline-lg text-foreground">SmartDevices</h1>
          <p className="font-body text-body-md text-muted-foreground">Quản lý đơn hàng, sổ địa chỉ & bảo hành IMEI</p>
        </div>
        <div className="grid grid-cols-2 p-1 rounded-lg bg-surface-container-low border border-border">
          <button type="button" onClick={() => setTab("login")} className={`py-2 rounded-md font-label text-label-md cursor-pointer ${tab === "login" ? "bg-primary text-on-primary" : "text-foreground"}`}>
            Đăng nhập
          </button>
          <button type="button" onClick={() => setTab("register")} className={`py-2 rounded-md font-label text-label-md cursor-pointer ${tab === "register" ? "bg-primary text-on-primary" : "text-foreground"}`}>
            Đăng ký
          </button>
        </div>
        {tab === "login" ? (
          <form className="flex flex-col gap-4" onSubmit={goAccount}>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-foreground">Email hoặc Số điện thoại</span>
              <input type="text" required placeholder="tuan.nguyen@gmail.com / 0908456789" className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-low border border-border font-body text-body-md focus:outline-none focus:ring-2 focus:ring-ring" />
            </label>
            <label className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-foreground">Mật khẩu</span>
                <button type="button" onClick={() => setForgot(true)} className="font-label text-label-sm text-foreground hover:underline cursor-pointer">
                  Quên mật khẩu?
                </button>
              </div>
              <input type="password" required placeholder="••••••••" className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-low border border-border font-body text-body-md focus:outline-none focus:ring-2 focus:ring-ring" />
            </label>
            {forgot && <p className="font-body text-body-sm text-muted-foreground">Liên kết đặt lại mật khẩu sẽ gửi tới email của bạn.</p>}
            <button type="submit" className={`w-full text-center py-3 rounded-md font-label text-label-lg ${accentBtn}`}>
              Đăng nhập ngay
            </button>
          </form>
        ) : (
          <form className="flex flex-col gap-4" onSubmit={goAccount}>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-foreground">Họ và tên</span>
              <input type="text" required placeholder="Nguyễn Minh Tuấn" className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-low border border-border font-body text-body-md" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-foreground">Email hoặc Số điện thoại</span>
              <input type="text" required placeholder="0908 456 789" className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-low border border-border font-body text-body-md" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-foreground">Tạo mật khẩu</span>
              <input type="password" required minLength={8} placeholder="Tối thiểu 8 ký tự" className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-low border border-border font-body text-body-md" />
            </label>
            <button type="submit" className={`w-full text-center py-3 rounded-md font-label text-label-lg ${primaryBtn}`}>
              Tạo tài khoản mới
            </button>
          </form>
        )}
        <div className="relative flex items-center justify-center">
          <div className="w-full border-t border-border" />
          <span className="px-3 bg-card font-label text-label-sm text-muted-foreground shrink-0">HOẶC</span>
          <div className="w-full border-t border-border" />
        </div>
        <button type="button" onClick={() => router.push("/account")} className="w-full inline-flex items-center justify-center gap-3 py-2.5 px-4 rounded-md border border-border bg-surface-container-low hover:bg-primary-container font-label text-label-lg text-foreground cursor-pointer transition-colors">
          <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
            <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
          </svg>
          <span>Tiếp tục với Google OAuth</span>
        </button>
        <div className="text-center">
          <Link href="/" className="font-label text-label-md text-muted-foreground hover:text-primary">
            ← Quay lại trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
