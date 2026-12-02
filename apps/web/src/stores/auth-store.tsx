"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import type { AuthUser, Tokens } from "@/lib/types";
import { clearSession, getSession, setSession, setUser, subscribeSession } from "@/stores/session";

type AuthState = {
  user: AuthUser | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (input: { email: string; password: string; fullName: string; phone?: string }) => Promise<AuthUser>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

async function loadUser(tokens: Tokens) {
  const existing = getSession();
  setSession({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, user: existing?.user ?? null });
  const user = await api<AuthUser>("/users/me");
  setUser(user);
  return user;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setCurrent] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setCurrent(getSession()?.user ?? null);
    sync();
    setReady(true);
    return subscribeSession(sync);
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      ready,
      async login(email, password) {
        const tokens = await api<Tokens>("/auth/login", { method: "POST", auth: false, body: JSON.stringify({ email, password }) });
        return loadUser(tokens);
      },
      async register(input) {
        const tokens = await api<Tokens>("/auth/register", { method: "POST", auth: false, body: JSON.stringify(input) });
        return loadUser(tokens);
      },
      async logout() {
        try {
          await api("/auth/logout", { method: "POST" });
        } catch {
          clearSession();
        }
        clearSession();
      },
    }),
    [ready, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth phải nằm trong AuthProvider");
  return value;
}
