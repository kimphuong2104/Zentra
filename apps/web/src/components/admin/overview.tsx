import Link from "next/link";
import { Icon, accentBtn, primaryBtn } from "@/components/store/ui";

const BARS = [
  { label: "310", height: "h-3/5", tone: "bg-secondary", day: "T3", hot: false },
  { label: "285", height: "h-1/2", tone: "bg-secondary", day: "T4", hot: false },
  { label: "410", height: "h-3/4", tone: "bg-primary", day: "T5", hot: false },
  { label: "390", height: "h-2/3", tone: "bg-primary", day: "T6", hot: false },
  { label: "445", height: "h-4/5", tone: "bg-primary", day: "T7", hot: false },
  { label: "422", height: "h-3/4", tone: "bg-primary", day: "CN", hot: false },
  { label: "482", height: "h-5/6", tone: "bg-accent", day: "Hôm nay", hot: true },
];

export function AdminOverview() {
  return (
    <main className="flex-1 p-6 lg:p-8 flex flex-col gap-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-foreground">Tổng quan vận hành</h1>
          <p className="font-body text-body-md text-muted-foreground">Cập nhật theo thời gian thực • Hôm nay 01/12/2026</p>
        </div>
        <Link href="/admin/products" className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-md font-label text-label-md ${accentBtn}`}>
          <Icon name="add" className="text-[18px]" /> Nhập thiết bị mới
        </Link>
      </header>
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <article className="bg-card border border-border rounded-xl p-5 flex flex-col gap-2">
          <span className="font-label text-label-md text-muted-foreground">Doanh thu hôm nay</span>
          <span className="font-headline text-headline-lg text-foreground tabular-nums">482.500.000₫</span>
          <span className="font-label text-label-sm text-foreground tabular-nums">+14.2% so với hôm qua</span>
        </article>
        <article className="bg-card border border-border rounded-xl p-5 flex flex-col gap-2">
          <span className="font-label text-label-md text-muted-foreground">Doanh thu tháng 12</span>
          <span className="font-headline text-headline-lg text-foreground tabular-nums">6.840.200.000₫</span>
          <span className="font-label text-label-sm text-foreground tabular-nums">Đạt 78% mục tiêu tháng</span>
        </article>
        <article className="bg-card border border-border rounded-xl p-5 flex flex-col gap-2">
          <span className="font-label text-label-md text-muted-foreground">Đơn hàng mới cần xử lý</span>
          <span className="font-headline text-headline-lg text-on-accent-container tabular-nums">24 đơn</span>
          <span className="font-label text-label-sm text-on-accent-container tabular-nums">6 đơn giao hỏa tốc 2h</span>
        </article>
        <article className="bg-card border border-border rounded-xl p-5 flex flex-col gap-2">
          <span className="font-label text-label-md text-muted-foreground">SKU sắp hết hàng (&lt;5 máy)</span>
          <span className="font-headline text-headline-lg text-destructive tabular-nums">7 SKU</span>
          <span className="font-label text-label-sm text-destructive">Cần nhập thêm MacBook M4 Pro 48GB</span>
        </article>
      </section>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 bg-card border border-border rounded-xl p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-headline text-headline-md text-foreground">Biểu đồ doanh thu 7 ngày qua</h2>
            <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">Đơn vị: Triệu VNĐ</span>
          </div>
          <div className="h-60 flex items-end justify-between gap-3 pt-6 border-b border-border pb-2">
            {BARS.map((bar) => (
              <div key={bar.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className={`font-label text-label-sm tabular-nums ${bar.hot ? "text-on-accent-container font-bold" : ""}`}>{bar.label}</span>
                <div className={`w-full rounded-t-md ${bar.tone} ${bar.height}`} />
              </div>
            ))}
          </div>
          <div className="flex justify-between font-label text-label-sm text-muted-foreground px-2">
            {BARS.map((bar) => (
              <span key={bar.day}>{bar.day}</span>
            ))}
          </div>
        </section>
        <section className="xl:col-span-5 bg-card border border-border rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-foreground">Đơn hàng cần xử lý gấp</h2>
            <Link href="/admin/orders" className="font-label text-label-md text-foreground hover:underline">
              Xem tất cả
            </Link>
          </div>
          <div className="flex flex-col gap-3">
            <div className="p-3.5 rounded-lg bg-surface-container-low border border-border flex items-center justify-between gap-3">
              <div>
                <p className="font-title text-title-md text-foreground tabular-nums">#SD-2026-8842 • Nguyễn Minh Tuấn</p>
                <p className="font-body text-body-sm text-muted-foreground">MacBook Pro 14 M4 Pro • Đã thanh toán VietQR</p>
              </div>
              <Link href="/admin/orders" className={`px-3 py-1.5 rounded-md font-label text-label-sm shrink-0 ${accentBtn}`}>
                Gán IMEI
              </Link>
            </div>
            <div className="p-3.5 rounded-lg bg-surface-container-low border border-border flex items-center justify-between gap-3">
              <div>
                <p className="font-title text-title-md text-foreground tabular-nums">#SD-2026-8840 • Lê Hoàng Phúc</p>
                <p className="font-body text-body-sm text-muted-foreground">Galaxy S25 Ultra 512GB • Hỏa tốc 2h</p>
              </div>
              <Link href="/admin/orders" className={`px-3 py-1.5 rounded-md font-label text-label-sm shrink-0 ${primaryBtn}`}>
                Duyệt đơn
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
