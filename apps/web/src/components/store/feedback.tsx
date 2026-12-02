"use client";

import { createContext, useContext, useMemo, useState } from "react";

type Toast = { id: number; message: string };

const ToastContext = createContext<{ notify: (message: string) => void } | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const value = useMemo(
    () => ({
      notify(message: string) {
        const id = Date.now();
        setToasts((current) => [...current, { id, message }]);
        window.setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 3600);
      },
    }),
    [],
  );
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed top-4 right-4 z-[60] flex flex-col gap-2 w-[min(360px,calc(100vw-2rem))]">
        {toasts.map((toast) => (
          <div key={toast.id} role="status" className="bg-card border border-border shadow-lg rounded-lg px-4 py-3 font-body text-body-sm text-foreground">
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error("useToast phải nằm trong ToastProvider");
  return value;
}

export function ProductImage({ src, alt, className = "" }: { src?: string | null; alt: string; className?: string }) {
  if (!src) {
    return (
      <div className={`bg-surface-container-low border border-border flex items-center justify-center text-muted-foreground ${className}`}>
        <span className="material-symbols-outlined text-[32px]" aria-hidden="true">
          devices
        </span>
      </div>
    );
  }
  return <img src={src} alt={alt} className={className} />;
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="h-72 rounded-lg bg-surface-container-low border border-border animate-pulse" />
      ))}
    </div>
  );
}
