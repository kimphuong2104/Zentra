"use client";

import { useEffect, useState } from "react";
import { errorMessage } from "@/lib/api";
import type { Brand, Category } from "@/lib/types";
import { listBrands, listCategories } from "@/features/products/api";

export function AdminCatalog() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([listCategories(), listBrands()])
      .then(([categoryRows, brandRows]) => {
        setCategories(categoryRows);
        setBrands(brandRows);
      })
      .catch((reason) => setError(errorMessage(reason)));
  }, []);

  return (
    <main className="flex-1 p-6 lg:p-8 flex flex-col gap-8">
      <header>
        <h1 className="font-headline text-headline-lg">Danh mục và thương hiệu</h1>
        <p className="font-body text-body-md text-muted-foreground">Dữ liệu đang dùng cho bộ lọc cửa hàng</p>
      </header>
      {error ? <p className="font-body text-body-md text-destructive">{error}</p> : null}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-card border border-border rounded-xl p-6 flex flex-col gap-3">
          <h2 className="font-headline text-headline-md">Danh mục</h2>
          {categories.map((category) => (
            <p key={category.id} className="font-body text-body-md">{category.name} • /{category.slug} • {category.type}</p>
          ))}
        </section>
        <section className="bg-card border border-border rounded-xl p-6 flex flex-col gap-3">
          <h2 className="font-headline text-headline-md">Thương hiệu</h2>
          {brands.map((brand) => (
            <p key={brand.id} className="font-body text-body-md">{brand.name} • {brand.slug}</p>
          ))}
        </section>
      </div>
    </main>
  );
}
