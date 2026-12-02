"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { errorMessage } from "@/lib/api";
import { useToast } from "@/components/store/feedback";
import { useAuth } from "@/stores/auth-store";
import { Icon, accentBtn, primaryBtn } from "@/components/store/ui";

export function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const { login, register } = useAuth();
  const { notify } = useToast();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [pending, setPending] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({ fullName: "", email: "", phone: "", password: "" });

  function go(role: "ADMIN" | "CUSTOMER") {
    const next = params.get("next");
    if (next && next.startsWith("/") && role !== "ADMIN") router.push(next);
    else router.push(role === "ADMIN" ? "/admin" : next && next.startsWith("/") ? next : "/account");
  }

  async function onLogin(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      const user = await login(loginForm.email, loginForm.password);
      go(user.role);
    } catch (error) {
      notify(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  async function onRegister(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      const user = await register({ ...registerForm, phone: registerForm.phone || undefined });
      go(user.role);
    } catch (error) {
      notify(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background">
      <div className="w-full max-w-md bg-card border border-border rounded-xl shadow-lg p-8 flex flex-col gap-6">
        <div className="flex flex-col items-center text-center gap-2">
          <Link href="/" className="w-12 h-12 rounded-lg bg-primary text-on-primary flex items-center justify-center">
            <Icon name="devices" className="text-[28px]" />
          </Link>
          <h1 className="font-headline text-headline-lg text-foreground">SmartDevices</h1>
          <p className="font-body text-body-md text-muted-foreground">Đăng nhập để quản lý giỏ hàng, đơn và bảo hành</p>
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
          <form className="flex flex-col gap-4" onSubmit={onLogin}>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">Email</span>
              <input type="email" required value={loginForm.email} onChange={(event) => setLoginForm({ ...loginForm, email: event.target.value })} placeholder="customer@smartdevices.vn" className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-low border border-border font-body text-body-md" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md">Mật khẩu</span>
              <input type="password" required value={loginForm.password} onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })} className="w-full px-3.5 py-2.5 rounded-md bg-surface-container-low border border-border font-body text-body-md" />
            </label>
            <button type="submit" disabled={pending} className={`w-full py-3 rounded-md font-label text-label-lg disabled:opacity-60 ${accentBtn}`}>
              {pending ? "Đang đăng nhập..." : "Đăng nhập ngay"}
            </button>
          </form>
        ) : (
          <form className="flex flex-col gap-4" onSubmit={onRegister}>
            <input required placeholder="Họ và tên" value={registerForm.fullName} onChange={(event) => setRegisterForm({ ...registerForm, fullName: event.target.value })} className="px-3.5 py-2.5 rounded-md bg-surface-container-low border border-border font-body text-body-md" />
            <input required type="email" placeholder="Email" value={registerForm.email} onChange={(event) => setRegisterForm({ ...registerForm, email: event.target.value })} className="px-3.5 py-2.5 rounded-md bg-surface-container-low border border-border font-body text-body-md" />
            <input placeholder="Số điện thoại" value={registerForm.phone} onChange={(event) => setRegisterForm({ ...registerForm, phone: event.target.value })} className="px-3.5 py-2.5 rounded-md bg-surface-container-low border border-border font-body text-body-md" />
            <input required type="password" minLength={8} placeholder="Mật khẩu tối thiểu 8 ký tự" value={registerForm.password} onChange={(event) => setRegisterForm({ ...registerForm, password: event.target.value })} className="px-3.5 py-2.5 rounded-md bg-surface-container-low border border-border font-body text-body-md" />
            <button type="submit" disabled={pending} className={`w-full py-3 rounded-md font-label text-label-lg disabled:opacity-60 ${primaryBtn}`}>
              {pending ? "Đang tạo..." : "Tạo tài khoản mới"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
