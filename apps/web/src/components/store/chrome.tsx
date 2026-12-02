"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { formatVnd } from "@/lib/format";
import { askAssistant, type RecommendedProduct } from "@/features/ai/api";
import { listProducts, money } from "@/features/products/api";
import type { ProductCard } from "@/lib/types";
import { useCart } from "@/features/cart/cart-store";
import { useAuth } from "@/stores/auth-store";
import { Icon, accentBtn, primaryBtn } from "@/components/store/ui";

const MEGA = [
  {
    title: "Laptop & MacBook",
    links: ["MacBook Pro / Air M4", "Laptop Gaming RTX 4070", "Ultrabook Văn phòng"],
  },
  {
    title: "Điện thoại & Tablet",
    links: ["iPhone 16 Series", "Samsung Galaxy S25 Ultra", "iPad Pro M4 OLED"],
  },
  {
    title: "Phụ kiện & Âm thanh",
    links: ["Tai nghe chống ồn", "Sạc nhanh GaN & Cáp", "Chuột & Bàn phím cơ"],
  },
];

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 shrink-0 cursor-pointer">
      <div className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center">
        <Icon name="devices" className="text-[24px]" />
      </div>
      {compact ? (
        <span className="font-headline text-headline-sm text-foreground">SmartDevices</span>
      ) : (
        <div className="flex flex-col">
          <span className="font-headline text-headline-sm text-foreground leading-none">SmartDevices</span>
          <span className="font-label text-label-sm text-muted-foreground">CHÍNH HÃNG • GIÁ TỐT</span>
        </div>
      )}
    </Link>
  );
}

function CartLink({ label }: { label?: string }) {
  const { cart } = useCart();
  const count = cart.count;
  return (
    <Link
      href="/cart"
      className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-primary-container text-on-primary-container font-label text-label-md hover:bg-secondary-container cursor-pointer"
    >
      <Icon name="shopping_cart" className="text-[20px]" />
      {label ? <span className="tabular-nums">{label.replace("(2)", `(${count})`)}</span> : <span className="hidden sm:inline">Giỏ hàng</span>}
      {!label && (
        <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-accent text-on-accent font-label text-label-sm tabular-nums">
          {count}
        </span>
      )}
    </Link>
  );
}

export function UtilityBar() {
  return (
    <div className="bg-primary text-on-primary py-2 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon name="verified" className="text-[16px]" />
          <span className="font-label text-label-md">Đại lý ủy quyền chính hãng Apple • Samsung • ASUS • Lenovo</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/compare" className="font-label text-label-md underline-offset-2 hover:underline cursor-pointer">
            So sánh máy
          </Link>
          <Link href="/admin" className="font-label text-label-md underline-offset-2 hover:underline cursor-pointer">
            Cổng vận hành Admin
          </Link>
        </div>
      </div>
    </div>
  );
}

export function HomeHeader() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<ProductCard[]>([]);

  useEffect(() => {
    const keyword = query.trim();
    if (keyword.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = window.setTimeout(() => {
      void listProducts({ q: keyword, limit: 5 })
        .then((result) => setSuggestions(result.data))
        .catch(() => setSuggestions([]));
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    const keyword = query.trim();
    router.push(keyword ? `/products?ai=1&q=${encodeURIComponent(keyword)}` : "/products");
  }

  return (
    <header className="sticky top-0 z-40 bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center gap-3 lg:gap-6">
        <Logo />
        <div className="relative">
          <button
            type="button"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-surface-container-low border border-border text-foreground font-label text-label-lg cursor-pointer hover:bg-primary-container transition-colors duration-state-change"
          >
            <Icon name="menu" className="text-[20px]" />
            <span>Danh mục</span>
            <Icon name="expand_more" className="text-[18px]" />
          </button>
          {menuOpen && (
            <div className="absolute left-0 top-full mt-2 w-[min(640px,calc(100vw-2rem))] bg-card border border-border rounded-lg shadow-xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-6 z-50">
              {MEGA.map((column) => (
                <div key={column.title} className="flex flex-col gap-2">
                  <span className="font-label text-label-md text-foreground uppercase">{column.title}</span>
                  {column.links.map((link) => (
                    <Link
                      key={link}
                      href={`/products?q=${encodeURIComponent(link)}`}
                      onClick={() => setMenuOpen(false)}
                      className="font-body text-body-md text-foreground hover:text-primary cursor-pointer"
                    >
                      {link}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
        <form onSubmit={submit} className="relative flex-1 min-w-[220px] max-w-xl basis-full lg:basis-auto">
          <div className="relative flex items-center">
            <Icon name="search" className="text-[20px] text-muted-foreground absolute left-3.5 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onFocus={() => setSearchOpen(true)}
              placeholder="Tìm MacBook M4, iPhone 16 Pro, laptop lập trình..."
              className="w-full pl-11 pr-24 py-2.5 rounded-md bg-surface-container-low border border-border font-body text-body-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary"
            />
            <button type="submit" className={`absolute right-1.5 px-3 py-1.5 rounded font-label text-label-md ${primaryBtn}`}>
              Tìm
            </button>
          </div>
          {searchOpen && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-card border border-border rounded-lg shadow-xl p-3 z-50 flex flex-col gap-2">
              <span className="font-label text-label-sm text-muted-foreground px-2">GỢI Ý SẢN PHẨM</span>
              {suggestions.map((item) => (
                <Link
                  key={item.slug}
                  href={`/products/${item.slug}`}
                  onClick={() => setSearchOpen(false)}
                  className="flex items-center gap-3 p-2 rounded-md hover:bg-surface-container-low cursor-pointer"
                >
                  <img src={item.image?.url} alt="" className="w-12 h-12 rounded object-cover border border-border bg-surface-container-low" />
                  <div className="flex-1 min-w-0">
                    <p className="font-title text-title-md text-foreground truncate">{item.name}</p>
                    <p className="font-body text-body-sm text-muted-foreground truncate">{item.brand.name}</p>
                  </div>
                  <span className="font-headline text-headline-sm text-on-accent-container tabular-nums">{formatVnd(money(item.priceFrom))}</span>
                </Link>
              ))}
            </div>
          )}
        </form>
        <div className="flex items-center gap-3 shrink-0 ml-auto">
          <Link
            href="/account"
            className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-md border border-border bg-card text-foreground font-label text-label-md hover:bg-surface-container-low cursor-pointer"
          >
            <Icon name="person" className="text-[20px]" />
            <span>Tài khoản</span>
          </Link>
          <CartLink />
        </div>
      </div>
    </header>
  );
}

export function ProductsHeader({ query, onQuery }: { query: string; onQuery: (value: string) => void }) {
  const { compareIds } = useCart();
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center gap-3 lg:gap-6">
        <Logo />
        <form
          className="relative flex-1 min-w-[220px] max-w-xl basis-full lg:basis-auto"
          onSubmit={(event) => {
            event.preventDefault();
            const keyword = query.trim();
            router.push(keyword ? `/products?ai=1&q=${encodeURIComponent(keyword)}` : "/products");
          }}
        >
          <div className="relative flex items-center">
            <Icon name="search" className="text-[20px] text-muted-foreground absolute left-3.5 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(event) => onQuery(event.target.value)}
              className="w-full pl-11 pr-20 py-2.5 rounded-md bg-surface-container-low border border-border font-body text-body-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button type="submit" className={`absolute right-1.5 px-3 py-1.5 rounded font-label text-label-md ${primaryBtn}`}>
              Tìm
            </button>
          </div>
        </form>
        <div className="flex items-center gap-3 shrink-0 ml-auto">
          <Link
            href="/compare"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-border bg-card text-foreground font-label text-label-md hover:bg-surface-container-low cursor-pointer"
          >
            <Icon name="compare_arrows" className="text-[18px]" />
            <span className="tabular-nums">So sánh ({compareIds.length})</span>
          </Link>
          <CartLink label="" />
        </div>
      </div>
    </header>
  );
}

export function DetailHeader({ name }: { name: string }) {
  const { cart } = useCart();
  const count = cart.count;
  return (
    <header className="sticky top-0 z-40 bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        <Logo compact />
        <nav className="hidden md:flex items-center gap-2 font-body text-body-sm text-muted-foreground min-w-0">
          <Link href="/" className="hover:text-primary">
            Trang chủ
          </Link>
          <span>/</span>
          <Link href="/products" className="hover:text-primary">
            Laptop
          </Link>
          <span>/</span>
          <span className="text-foreground font-semibold truncate">{name}</span>
        </nav>
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-primary-container text-on-primary-container font-label text-label-md cursor-pointer"
        >
          <Icon name="shopping_cart" className="text-[20px]" />
          <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-accent text-on-accent font-label text-label-sm tabular-nums">
            {count}
          </span>
        </Link>
      </div>
    </header>
  );
}

export function CompareHeader() {
  return (
    <header className="sticky top-0 z-40 bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        <Logo compact />
        <h1 className="font-headline text-headline-md text-foreground hidden sm:block">So sánh cấu hình thiết bị</h1>
        <Link href="/products" className="px-4 py-2 rounded-md border border-border bg-card font-label text-label-md hover:bg-surface-container-low cursor-pointer">
          Quay lại danh sách
        </Link>
      </div>
    </header>
  );
}

export function CartHeader() {
  const { cart } = useCart();
  const count = cart.count;
  return (
    <header className="sticky top-0 z-40 bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <Logo compact />
        <span className="font-headline text-headline-md text-foreground tabular-nums">Giỏ hàng của bạn ({count})</span>
        <Link href="/products" className="font-label text-label-md text-foreground hover:underline cursor-pointer">
          Tiếp tục mua sắm
        </Link>
      </div>
    </header>
  );
}

export function CheckoutHeader() {
  return (
    <header className="bg-card border-b border-border py-4 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
        <Link href="/cart" className="inline-flex items-center gap-2 font-label text-label-md text-foreground hover:text-primary cursor-pointer">
          <Icon name="arrow_back" className="text-[20px]" />
          <span>Quay lại giỏ hàng</span>
        </Link>
        <span className="font-headline text-headline-sm text-foreground">Thanh toán an toàn</span>
        <span className="inline-flex items-center gap-1 font-label text-label-sm text-foreground">
          <Icon name="lock" className="text-[16px]" /> Bảo mật SSL
        </span>
      </div>
    </header>
  );
}

export function AccountHeader() {
  const { cart } = useCart();
  const { logout } = useAuth();
  const router = useRouter();
  const count = cart.count;
  return (
    <header className="sticky top-0 z-40 bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        <Logo compact />
        <div className="flex items-center gap-3">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-primary-container text-on-primary-container font-label text-label-md cursor-pointer"
          >
            <Icon name="shopping_cart" className="text-[20px]" />
            <span className="tabular-nums">Giỏ hàng ({count})</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              void logout().then(() => router.push("/login"));
            }}
            className="px-3.5 py-2 rounded-md border border-border font-label text-label-md hover:bg-surface-container-low cursor-pointer"
          >
            Đăng xuất
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="bg-card border-t border-border py-10 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="flex flex-col gap-2">
          <span className="font-headline text-headline-sm text-foreground">SmartDevices</span>
          <p className="font-body text-body-sm text-muted-foreground">
            Hệ thống bán lẻ Laptop, Điện thoại, Tablet & Phụ kiện chính hãng bảo hành điện tử theo IMEI.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md text-foreground">Danh mục</span>
          <Link href="/products" className="font-body text-body-sm text-muted-foreground hover:text-primary">
            Laptop & MacBook
          </Link>
          <Link href="/products?q=Flagship" className="font-body text-body-sm text-muted-foreground hover:text-primary">
            Điện thoại Flagship
          </Link>
        </div>
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md text-foreground">Hỗ trợ khách hàng</span>
          <Link href="/account" className="font-body text-body-sm text-muted-foreground hover:text-primary">
            Tra cứu bảo hành IMEI
          </Link>
          <Link href="/compare" className="font-body text-body-sm text-muted-foreground hover:text-primary">
            So sánh thông số máy
          </Link>
        </div>
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md text-foreground">Vận hành</span>
          <Link href="/admin" className="font-body text-body-sm text-muted-foreground hover:text-primary">
            Bảng điều khiển Admin
          </Link>
          <Link href="/login" className="font-body text-body-sm text-muted-foreground hover:text-primary">
            Đăng nhập / Đăng ký
          </Link>
        </div>
      </div>
    </footer>
  );
}

const AI_PROMPTS = ["Laptop lập trình khoảng 30 triệu", "So sánh iPhone và Galaxy Ultra"];

type ChatLine = { from: "ai" | "user"; text: string; products?: RecommendedProduct[] };

export function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [messages, setMessages] = useState<ChatLine[]>([
    {
      from: "ai",
      text: "Chào bạn! Bạn đang tìm Laptop hay Điện thoại trong tầm giá nào? Mình có thể so sánh cấu hình hoặc gợi ý máy đang còn hàng.",
    },
  ]);

  async function ask(text: string) {
    const history = messages.slice(1).slice(-6).map((message) => ({
      role: message.from === "user" ? ("user" as const) : ("assistant" as const),
      content: message.text,
    }));
    setMessages((current) => [...current, { from: "user", text }]);
    setDraft("");
    setOpen(true);
    setPending(true);
    try {
      const reply = await askAssistant(text, history);
      setMessages((current) => [...current, { from: "ai", text: reply.answer, products: reply.recommended_products }]);
    } catch (reason) {
      const detail = reason instanceof Error ? reason.message : "Trợ lý đang bận, bạn thử lại giúp mình.";
      setMessages((current) => [...current, { from: "ai", text: detail }]);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="fixed bottom-6 right-4 sm:right-6 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="w-80 sm:w-96 bg-card border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col">
          <div className="bg-primary text-on-primary px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Icon name="smart_toy" className="text-[20px]" />
              <span className="font-title text-title-md">Trợ lý AI Chọn Máy</span>
            </div>
            <button type="button" aria-label="Đóng trợ lý AI" onClick={() => setOpen(false)} className="p-1 rounded hover:bg-secondary cursor-pointer">
              <Icon name="close" className="text-[18px]" />
            </button>
          </div>
          <div className="p-4 flex flex-col gap-3 max-h-96 overflow-y-auto bg-surface-container-low">
            {messages.map((message, index) => (
              <div
                key={`${message.from}-${index}`}
                className={`rounded-lg p-3 font-body text-body-sm ${message.from === "ai" ? "bg-card border border-border text-foreground" : "bg-primary-container text-on-primary-container self-end"}`}
              >
                <p className="whitespace-pre-wrap">{message.text}</p>
                {message.products && message.products.length > 0 ? (
                  <div className="mt-2 flex flex-col gap-2">
                    {message.products.map((product) => (
                      <Link key={product.id} href={`/products/${product.slug}`} className="rounded-md border border-border bg-surface-container-low p-2 flex flex-col gap-1">
                        <span className="font-label text-label-sm text-muted-foreground">{product.brand}</span>
                        <span className="font-title text-title-md text-foreground">{product.name}</span>
                        <span className="font-headline text-headline-sm text-on-accent-container tabular-nums">
                          {product.priceFrom != null ? formatVnd(product.priceFrom) : "Đang cập nhật giá"}
                        </span>
                        {product.highlightSpecs.length > 0 ? (
                          <span className="font-body text-body-sm text-muted-foreground">{product.highlightSpecs.join(" · ")}</span>
                        ) : null}
                        <span>{product.reason}</span>
                        <span className="font-label text-label-sm text-primary">Xem chi tiết</span>
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
            {pending ? <p className="font-body text-body-sm text-muted-foreground">Đang đối chiếu sản phẩm còn hàng…</p> : null}
            <div className="flex flex-wrap gap-1.5">
              {AI_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={pending}
                  onClick={() => ask(prompt)}
                  className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm cursor-pointer disabled:opacity-60"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
          <form
            className="p-3 border-t border-border bg-card flex items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (draft.trim() && !pending) void ask(draft.trim());
            }}
          >
            <input
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              disabled={pending}
              placeholder="Hỏi AI về cấu hình, tồn kho..."
              className="flex-1 px-3 py-2 rounded-md bg-surface-container-low border border-border font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-60"
            />
            <button type="submit" aria-label="Gửi tin nhắn" disabled={pending} className={`p-2 rounded-md disabled:opacity-60 ${accentBtn}`}>
              <Icon name="send" className="text-[18px]" />
            </button>
          </form>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={`inline-flex items-center gap-2 px-4 py-3 rounded-full shadow-lg font-label text-label-lg ${accentBtn} motion-safe:hover:scale-105`}
      >
        <Icon name="smart_toy" className="text-[22px]" />
        <span>Tư vấn AI</span>
      </button>
    </div>
  );
}
