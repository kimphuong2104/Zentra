"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { SUGGESTIONS } from "@/lib/catalog";
import { formatVnd } from "@/lib/format";
import { useCart } from "@/components/store/cart-context";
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
  const { count } = useCart();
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
  const suggestions = SUGGESTIONS.filter((item) => {
    const haystack = `${item.name} ${item.spec}`.toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  });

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
    router.push(query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : "/products");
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
                  <img src={item.image} alt="" className="w-12 h-12 rounded object-cover border border-border" />
                  <div className="flex-1 min-w-0">
                    <p className="font-title text-title-md text-foreground truncate">{item.name}</p>
                    <p className="font-body text-body-sm text-muted-foreground">{item.spec}</p>
                  </div>
                  <span className="font-headline text-headline-sm text-on-accent-container tabular-nums">{formatVnd(item.price)}</span>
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
            router.push(query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : "/products");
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
  const { count } = useCart();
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
  const { count } = useCart();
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
  const { count } = useCart();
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
          <Link href="/login" className="px-3.5 py-2 rounded-md border border-border font-label text-label-md hover:bg-surface-container-low cursor-pointer">
            Đăng xuất
          </Link>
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

const AI_REPLIES: Record<string, string> = {
  "Laptop code 30–40 triệu":
    "Trong tầm 30–40 triệu, mình ưu tiên máy RAM từ 16GB, màn OLED và pin trên 12 giờ. iPad Pro M4 (36.490.000₫) hợp sáng tạo; nếu cần bàn phím full, ThinkPad X1 Carbon Gen 12 đang ở 44.990.000₫ và nặng 1.09kg.",
  "So sánh S25 Ultra vs 16 Pro Max":
    "Galaxy S25 Ultra 512GB (28.990.000₫) có S Pen và zoom tele. iPhone 16 Pro Max 256GB (31.990.000₫) quay video ổn định hơn và kích hoạt bảo hành Apple VN theo IMEI ngay khi nhận máy. Bạn đang ưu tiên bút cảm ứng hay hệ sinh thái Apple?",
};

export function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<{ from: "ai" | "user"; text: string }[]>([
    {
      from: "ai",
      text: "Chào bạn! Bạn đang tìm Laptop hay Điện thoại trong tầm giá nào? Mình có thể so sánh cấu hình hoặc kiểm tra tồn kho tại chi nhánh gần nhất.",
    },
  ]);

  function ask(text: string) {
    const reply =
      AI_REPLIES[text] ??
      "Mình đã ghi nhận câu hỏi. Với nhu cầu này, MacBook Pro 14 M4 Pro (24GB/512GB) và ROG Zephyrus G16 đang còn hàng giao hỏa tốc 2 giờ nội thành.";
    setMessages((current) => [...current, { from: "user", text }, { from: "ai", text: reply }]);
    setDraft("");
    setOpen(true);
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
          <div className="p-4 flex flex-col gap-3 max-h-72 overflow-y-auto bg-surface-container-low">
            {messages.map((message, index) => (
              <div
                key={`${message.from}-${index}`}
                className={`rounded-lg p-3 font-body text-body-sm ${message.from === "ai" ? "bg-card border border-border text-foreground" : "bg-primary-container text-on-primary-container self-end"}`}
              >
                {message.text}
              </div>
            ))}
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(AI_REPLIES).map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => ask(prompt)}
                  className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm cursor-pointer"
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
              if (draft.trim()) ask(draft.trim());
            }}
          >
            <input
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Hỏi AI về cấu hình, tồn kho..."
              className="flex-1 px-3 py-2 rounded-md bg-surface-container-low border border-border font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button type="submit" aria-label="Gửi tin nhắn" className={`p-2 rounded-md ${accentBtn}`}>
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
