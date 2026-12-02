import type { AuthUser } from "@/lib/types";

const KEY = "sd-session-v1";

export type Session = {
  accessToken: string;
  refreshToken: string;
  user: AuthUser | null;
};

const listeners = new Set<() => void>();

function read(): Session | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
}

function write(session: Session | null) {
  if (typeof window === "undefined") return;
  if (session) window.localStorage.setItem(KEY, JSON.stringify(session));
  else window.localStorage.removeItem(KEY);
  listeners.forEach((listener) => listener());
}

export function subscribeSession(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSession() {
  return read();
}

export function getAccessToken() {
  return read()?.accessToken ?? null;
}

export function getRefreshToken() {
  return read()?.refreshToken ?? null;
}

export function setSession(session: Session) {
  write(session);
}

export function setTokens(accessToken: string, refreshToken: string) {
  const current = read();
  write({ accessToken, refreshToken, user: current?.user ?? null });
}

export function setUser(user: AuthUser) {
  const current = read();
  if (!current) return;
  write({ ...current, user });
}

export function clearSession() {
  write(null);
}
