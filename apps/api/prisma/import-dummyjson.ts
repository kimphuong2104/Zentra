import { CategoryType, Prisma, PrismaClient } from "@prisma/client";

const SOURCE = "https://dummyjson.com/products?limit=200";
const VND_PER_USD = 25_000;

const KNOWN_CATEGORIES: Record<string, { slug: string; name: string; type: CategoryType }> = {
  laptops: { slug: "laptop", name: "Laptop", type: CategoryType.LAPTOP },
  smartphones: { slug: "dien-thoai", name: "Điện thoại", type: CategoryType.PHONE },
  tablets: { slug: "tablet", name: "Tablet", type: CategoryType.TABLET },
  "mobile-accessories": { slug: "phu-kien", name: "Phụ kiện", type: CategoryType.ACCESSORY },
};

const EXCLUDED_TITLES = new Set(["TV Studio Camera Pedestal"]);

type DummyProduct = {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage?: number;
  rating?: number;
  stock?: number;
  brand?: string;
  sku: string;
  weight?: number;
  dimensions?: { width: number; height: number; depth: number };
  warrantyInformation?: string;
  shippingInformation?: string;
  images?: string[];
  thumbnail?: string;
  reviews?: { rating: number }[];
};

function slugify(value: string) {
  const slug = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
  return slug || "san-pham";
}

function toVnd(usd: number) {
  return Math.max(1_000, Math.round((usd * VND_PER_USD) / 1_000) * 1_000);
}

export async function importDummyJson(prisma: PrismaClient) {
  const response = await fetch(SOURCE);
  if (!response.ok) throw new Error(`DummyJSON trả về ${response.status}`);
  const payload = (await response.json()) as { products: DummyProduct[] };
  const items = payload.products.filter((item) => KNOWN_CATEGORIES[item.category] && !EXCLUDED_TITLES.has(item.title));
  const keepSlugs = new Set(items.map((item) => `${slugify(item.title)}-${item.id}`));
  const imported = await prisma.product.findMany({
    where: { baseSpecs: { path: ["source"], equals: "dummyjson" } },
    select: { id: true, slug: true },
  });
  const removeIds = imported.filter((product) => !keepSlugs.has(product.slug)).map((product) => product.id);
  if (removeIds.length) {
    await prisma.product.deleteMany({ where: { id: { in: removeIds } } });
  }

  let created = 0;

  for (const item of items) {
    const categorySeed = KNOWN_CATEGORIES[item.category];
    const category = await prisma.category.upsert({
      where: { slug: categorySeed.slug },
      update: { name: categorySeed.name, type: categorySeed.type },
      create: categorySeed,
    });

    const brandName = item.brand?.trim() || "Khác";
    const brandSlug = slugify(brandName);
    const brand = await prisma.brand.upsert({
      where: { slug: brandSlug },
      update: { name: brandName },
      create: { slug: brandSlug, name: brandName },
    });

    const slug = `${slugify(item.title)}-${item.id}`;
    const price = toVnd(item.price);
    const compareAt =
      item.discountPercentage && item.discountPercentage > 0
        ? toVnd(item.price / (1 - item.discountPercentage / 100))
        : undefined;
    const dimensions = item.dimensions
      ? `${item.dimensions.width} × ${item.dimensions.height} × ${item.dimensions.depth} cm`
      : undefined;
    const baseSpecs: Prisma.InputJsonValue = {
      source: "dummyjson",
      ...(item.weight ? { weight: `${item.weight}` } : {}),
      ...(dimensions ? { dimensions } : {}),
      ...(item.warrantyInformation ? { warranty: item.warrantyInformation } : {}),
      ...(item.shippingInformation ? { shipping: item.shippingInformation } : {}),
    };
    const product = await prisma.product.upsert({
      where: { slug },
      update: {
        name: item.title,
        description: item.description,
        categoryId: category.id,
        brandId: brand.id,
        baseSpecs,
        ratingAvg: Math.min(9.99, Number((item.rating ?? 0).toFixed(2))),
        reviewCount: 0,
        isPublished: true,
      },
      create: {
        name: item.title,
        slug,
        description: item.description,
        categoryId: category.id,
        brandId: brand.id,
        baseSpecs,
        ratingAvg: Math.min(9.99, Number((item.rating ?? 0).toFixed(2))),
        reviewCount: 0,
      },
    });

    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    const urls = [...(item.thumbnail ? [item.thumbnail] : []), ...(item.images ?? [])].filter(
      (url, index, all) => all.indexOf(url) === index,
    );
    if (urls.length) {
      await prisma.productImage.createMany({
        data: urls.map((url, index) => ({ productId: product.id, url, alt: item.title, sortOrder: index })),
      });
    }

    const variantData = {
      name: "Tiêu chuẩn",
      attributes: { color: "Mặc định" },
      price,
      compareAtPrice: compareAt && compareAt > price ? compareAt : null,
      stock: item.stock ?? 0,
      productId: product.id,
    };
    await prisma.productVariant.upsert({
      where: { sku: item.sku },
      update: variantData,
      create: { sku: item.sku, ...variantData },
    });
    created += 1;
  }

  const removedCategories = await prisma.category.deleteMany({ where: { products: { none: {} } } });
  const removedBrands = await prisma.brand.deleteMany({ where: { products: { none: {} } } });
  console.log(
    `Giữ ${created} thiết bị điện tử từ DummyJSON. Đã gỡ ${removeIds.length} sản phẩm, ${removedCategories.count} danh mục và ${removedBrands.count} thương hiệu không phù hợp.`,
  );
  return created;
}

const isDirectRun = process.argv[1]?.replace(/\\/g, "/").endsWith("prisma/import-dummyjson.ts");
if (isDirectRun) {
  const prisma = new PrismaClient();
  importDummyJson(prisma)
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
