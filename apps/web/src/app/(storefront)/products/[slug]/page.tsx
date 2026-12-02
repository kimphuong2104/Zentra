import type { Metadata } from "next";
import { ProductDetail } from "@/components/store/detail-page";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
  try {
    const response = await fetch(`${base}/products/${slug}`, { next: { revalidate: 30 } });
    if (!response.ok) return { title: "Chi tiết sản phẩm" };
    const product = (await response.json()) as { name?: string };
    return { title: product.name ?? "Chi tiết sản phẩm" };
  } catch {
    return { title: "Chi tiết sản phẩm" };
  }
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductDetail slug={slug} />;
}
