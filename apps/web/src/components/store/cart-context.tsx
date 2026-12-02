"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { productBySlug, VOUCHER_AMOUNT, VOUCHER_CODE } from "@/lib/catalog";

export type CartLine = {
  lineId: string;
  slug: string;
  name: string;
  sku: string;
  image: string;
  variantLabel: string;
  color: string;
  unitPrice: number;
  qty: number;
  note?: string;
  variants?: { label: string; price: number; sku: string }[];
  colors?: string[];
};

type CartState = {
  lines: CartLine[];
  voucher: string | null;
  compareIds: string[];
};

const STORAGE_KEY = "sd-cart-v1";

const SEED_LINES: CartLine[] = [
  {
    lineId: "macbook-pro-14-m4-pro:MBP14-M4P-24-512",
    slug: "macbook-pro-14-m4-pro",
    name: "MacBook Pro 14 M4 Pro (2026)",
    sku: "MBP14-M4P-24-512",
    image: productBySlug("macbook-pro-14-m4-pro")!.image,
    variantLabel: "24GB RAM / 512GB SSD",
    color: "Đen Không Gian",
    unitPrice: 49990000,
    qty: 1,
    note: "Bảo hành Apple VN 12 tháng",
    variants: [
      { label: "24GB RAM / 512GB SSD", price: 49990000, sku: "MBP14-M4P-24-512" },
      { label: "48GB RAM / 1TB SSD", price: 59490000, sku: "MBP14-M4P-48-1TB" },
    ],
    colors: ["Đen Không Gian", "Bạc (Silver)"],
  },
  {
    lineId: "airpods-max:APM-USBC-SAGE",
    slug: "airpods-max",
    name: "Apple AirPods Max USB-C",
    sku: "APM-USBC-SAGE",
    image: productBySlug("airpods-max")!.image,
    variantLabel: "USB-C",
    color: "Xanh Rêu (Sage)",
    unitPrice: 12490000,
    qty: 1,
    note: "Flash Sale -14%",
    colors: ["Xanh Rêu (Sage)", "Đêm Thẳm (Midnight)"],
  },
];

const SEED: CartState = {
  lines: SEED_LINES,
  voucher: VOUCHER_CODE,
  compareIds: ["macbook-pro-14-m4-pro", "rog-zephyrus-g16"],
};

type CartContextValue = CartState & {
  count: number;
  subtotal: number;
  discount: number;
  total: number;
  addLine: (line: Omit<CartLine, "lineId" | "qty"> & { qty?: number }) => void;
  setQty: (lineId: string, qty: number) => void;
  setVariant: (lineId: string, sku: string) => void;
  setColor: (lineId: string, color: string) => void;
  removeLine: (lineId: string) => void;
  applyVoucher: (code: string) => "applied" | "invalid" | "cleared";
  addCompare: (slug: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CartState>(SEED);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as CartState;
        if (Array.isArray(parsed.lines)) setState(parsed);
      } catch {
        setState(SEED);
      }
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, ready]);

  const value = useMemo<CartContextValue>(() => {
    const count = state.lines.reduce((sum, line) => sum + line.qty, 0);
    const subtotal = state.lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);
    const discount = state.voucher === VOUCHER_CODE ? Math.min(VOUCHER_AMOUNT, subtotal) : 0;
    return {
      ...state,
      count,
      subtotal,
      discount,
      total: Math.max(0, subtotal - discount),
      addLine: (line) => {
        const lineId = `${line.slug}:${line.sku}`;
        setState((current) => {
          const existing = current.lines.find((item) => item.lineId === lineId);
          if (existing) {
            return {
              ...current,
              lines: current.lines.map((item) =>
                item.lineId === lineId ? { ...item, qty: item.qty + (line.qty ?? 1) } : item,
              ),
            };
          }
          return { ...current, lines: [...current.lines, { ...line, lineId, qty: line.qty ?? 1 }] };
        });
      },
      setQty: (lineId, qty) => {
        setState((current) => ({
          ...current,
          lines: current.lines.map((line) => (line.lineId === lineId ? { ...line, qty: Math.max(1, qty) } : line)),
        }));
      },
      setVariant: (lineId, sku) => {
        setState((current) => ({
          ...current,
          lines: current.lines.map((line) => {
            const next = line.variants?.find((item) => item.sku === sku);
            if (line.lineId !== lineId || !next) return line;
            return { ...line, sku: next.sku, variantLabel: next.label, unitPrice: next.price, lineId: `${line.slug}:${next.sku}` };
          }),
        }));
      },
      setColor: (lineId, color) => {
        setState((current) => ({
          ...current,
          lines: current.lines.map((line) => (line.lineId === lineId ? { ...line, color } : line)),
        }));
      },
      removeLine: (lineId) => {
        setState((current) => ({ ...current, lines: current.lines.filter((line) => line.lineId !== lineId) }));
      },
      applyVoucher: (code) => {
        const normalized = code.trim().toUpperCase();
        if (!normalized) {
          setState((current) => ({ ...current, voucher: null }));
          return "cleared";
        }
        if (normalized === VOUCHER_CODE) {
          setState((current) => ({ ...current, voucher: VOUCHER_CODE }));
          return "applied";
        }
        return "invalid";
      },
      addCompare: (slug) => {
        setState((current) =>
          current.compareIds.includes(slug) ? current : { ...current, compareIds: [...current.compareIds, slug] },
        );
      },
    };
  }, [state]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider");
  return value;
}
