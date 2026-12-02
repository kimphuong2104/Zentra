"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Cart } from "@/lib/types";
import { getAccessToken } from "@/stores/session";
import { useAuth } from "@/stores/auth-store";

const EMPTY: Cart = { items: [], subtotal: 0, count: 0 };
const COMPARE_KEY = "sd-compare-v1";

type CartContextValue = {
  cart: Cart;
  loading: boolean;
  compareIds: string[];
  addItem: (variantId: string, quantity?: number) => Promise<void>;
  setQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  reload: () => Promise<void>;
  addCompare: (slug: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const [cart, setCart] = useState<Cart>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  useEffect(() => {
    const raw = window.localStorage.getItem(COMPARE_KEY);
    if (raw) setCompareIds(JSON.parse(raw) as string[]);
  }, []);

  const reload = useCallback(async () => {
    if (!getAccessToken()) {
      setCart(EMPTY);
      return;
    }
    setLoading(true);
    try {
      setCart(await api<Cart>("/cart"));
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) setCart(EMPTY);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (ready) void reload();
  }, [ready, reload, user]);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      loading,
      compareIds,
      reload,
      async addItem(variantId, quantity = 1) {
        if (!getAccessToken()) throw new ApiError(401, "Đăng nhập để thêm vào giỏ");
        await api("/cart/items", { method: "POST", body: JSON.stringify({ variantId, quantity }) });
        await reload();
      },
      async setQuantity(itemId, quantity) {
        await api(`/cart/items/${itemId}`, { method: "PATCH", body: JSON.stringify({ quantity }) });
        await reload();
      },
      async removeItem(itemId) {
        await api(`/cart/items/${itemId}`, { method: "DELETE" });
        await reload();
      },
      addCompare(slug) {
        setCompareIds((current) => {
          const next = current.includes(slug) ? current : [...current, slug].slice(-3);
          window.localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
          return next;
        });
      },
    }),
    [cart, compareIds, loading, reload],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart phải nằm trong CartProvider");
  return value;
}
