import { CategoryType, PrismaClient, Role, UnitStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { importDummyJson } from "./import-dummyjson";

const prisma = new PrismaClient();

type VariantSeed = {
  sku: string;
  name: string;
  attributes: { ram?: number; ssd?: number; storage?: number; color: string };
  price: number;
  compareAtPrice?: number;
  stock: number;
  units?: { imei?: string; serialNumber?: string }[];
};

type ProductSeed = {
  name: string;
  slug: string;
  description: string;
  category: string;
  brand: string;
  baseSpecs: Record<string, string>;
  variants: VariantSeed[];
};

const products: ProductSeed[] = [
  {
    name: "MacBook Pro 14 M4 Pro",
    slug: "macbook-pro-14-m4-pro",
    description: "MacBook Pro 14 inch M4 Pro chính hãng Apple Việt Nam, giao hỏa tốc 2 giờ.",
    category: "laptop",
    brand: "apple",
    baseSpecs: { cpu: "Apple M4 Pro 12-core", gpu: "16-core GPU", display: "14.2\" Liquid Retina XDR 120Hz", battery: "22 giờ", os: "macOS", weight: "1.60 kg" },
    variants: [
      { sku: "MBP14-M4P-24-512", name: "24GB / 512GB / Đen Không Gian", attributes: { ram: 24, ssd: 512, color: "Đen Không Gian" }, price: 49990000, stock: 14, units: [{ serialNumber: "C02ZN1X9MD6R" }, { serialNumber: "C02ZN1X9MD70" }] },
      { sku: "MBP14-M4P-48-1TB", name: "48GB / 1TB / Đen Không Gian", attributes: { ram: 48, ssd: 1024, color: "Đen Không Gian" }, price: 59490000, stock: 5, units: [{ serialNumber: "C02ZN48T1TB1" }] },
      { sku: "MBP14-M4P-24-512-SLV", name: "24GB / 512GB / Bạc", attributes: { ram: 24, ssd: 512, color: "Bạc" }, price: 49990000, stock: 8 },
    ],
  },
  {
    name: "Dell XPS 14",
    slug: "dell-xps-14",
    description: "Ultrabook Dell XPS 14 cho lập trình và văn phòng, màn OLED.",
    category: "laptop",
    brand: "dell",
    baseSpecs: { cpu: "Intel Core Ultra 7", gpu: "Intel Arc", display: "14.5\" OLED 120Hz", battery: "14 giờ", os: "Windows 11", weight: "1.68 kg" },
    variants: [
      { sku: "XPS14-U7-16-512", name: "16GB / 512GB / Bạc", attributes: { ram: 16, ssd: 512, color: "Bạc" }, price: 42990000, stock: 10, units: [{ serialNumber: "DLLXPS14001" }] },
      { sku: "XPS14-U7-32-1TB", name: "32GB / 1TB / Bạc", attributes: { ram: 32, ssd: 1024, color: "Bạc" }, price: 48990000, stock: 6 },
    ],
  },
  {
    name: "ROG Zephyrus G16 OLED",
    slug: "rog-zephyrus-g16",
    description: "Laptop gaming ASUS ROG Zephyrus G16, RTX 4070, màn OLED 240Hz.",
    category: "laptop",
    brand: "asus",
    baseSpecs: { cpu: "Intel Core Ultra 9 185H", gpu: "NVIDIA RTX 4070 8GB", display: "16\" OLED 240Hz", battery: "9 giờ", os: "Windows 11", weight: "1.85 kg" },
    variants: [
      { sku: "G16-U9-32-1TB", name: "32GB / 1TB / Đen Eclipse", attributes: { ram: 32, ssd: 1024, color: "Đen Eclipse" }, price: 45490000, compareAtPrice: 55490000, stock: 6, units: [{ serialNumber: "ROGG16001" }, { serialNumber: "ROGG16002" }] },
      { sku: "G16-U9-16-512", name: "16GB / 512GB / Xám", attributes: { ram: 16, ssd: 512, color: "Xám Platinum" }, price: 41990000, stock: 4 },
    ],
  },
  {
    name: "ThinkPad X1 Carbon Gen 12",
    slug: "thinkpad-x1-carbon",
    description: "ThinkPad X1 Carbon Gen 12 nặng 1.09kg, pin tới 15 giờ.",
    category: "laptop",
    brand: "lenovo",
    baseSpecs: { cpu: "Intel Core Ultra 7 155U", gpu: "Intel Graphics", display: "14\" OLED 2.8K 120Hz", battery: "15 giờ", os: "Windows 11", weight: "1.09 kg" },
    variants: [
      { sku: "X1C-G12-32-1TB", name: "32GB / 1TB / Đen", attributes: { ram: 32, ssd: 1024, color: "Đen" }, price: 44990000, stock: 7, units: [{ serialNumber: "TPX1C12001" }] },
      { sku: "X1C-G12-16-512", name: "16GB / 512GB / Đen", attributes: { ram: 16, ssd: 512, color: "Đen" }, price: 39990000, stock: 9 },
    ],
  },
  {
    name: "iPhone 16 Pro Max 256GB",
    slug: "iphone-16-pro-max",
    description: "iPhone 16 Pro Max VN/A, kích hoạt bảo hành Apple theo IMEI.",
    category: "dien-thoai",
    brand: "apple",
    baseSpecs: { cpu: "A18 Pro", gpu: "Apple GPU", display: "6.9\" Super Retina XDR 120Hz", battery: "Cả ngày", os: "iOS", weight: "227 g" },
    variants: [
      { sku: "IP16PM-256-DES", name: "256GB / Titan Sa Mạc", attributes: { storage: 256, color: "Titan Sa Mạc" }, price: 31990000, compareAtPrice: 36490000, stock: 22, units: [{ imei: "358910442190841" }, { imei: "358910442190842" }] },
      { sku: "IP16PM-512-DES", name: "512GB / Titan Sa Mạc", attributes: { storage: 512, color: "Titan Sa Mạc" }, price: 36990000, stock: 9, units: [{ imei: "358910442190900" }] },
      { sku: "IP16PM-256-BLK", name: "256GB / Titan Đen", attributes: { storage: 256, color: "Titan Đen" }, price: 31990000, stock: 11 },
    ],
  },
  {
    name: "Xiaomi 14T Pro",
    slug: "xiaomi-14t-pro",
    description: "Xiaomi 14T Pro camera Leica, sạc nhanh 120W.",
    category: "dien-thoai",
    brand: "xiaomi",
    baseSpecs: { cpu: "Dimensity 9300+", gpu: "Immortalis-G720", display: "6.67\" AMOLED 144Hz", battery: "5000 mAh", os: "Android", weight: "209 g" },
    variants: [
      { sku: "MI14T-256-BLK", name: "256GB / Đen", attributes: { storage: 256, color: "Đen" }, price: 14990000, stock: 18, units: [{ imei: "860000140000001" }] },
      { sku: "MI14T-512-BLU", name: "512GB / Xanh", attributes: { storage: 512, color: "Xanh" }, price: 16990000, stock: 12 },
    ],
  },
  {
    name: "iPad Pro M4 13 inch Wi-Fi",
    slug: "ipad-pro-m4",
    description: "iPad Pro 13 inch chip M4, màn Tandem OLED.",
    category: "tablet",
    brand: "apple",
    baseSpecs: { cpu: "Apple M4", gpu: "10-core GPU", display: "13\" Tandem OLED", battery: "10 giờ", os: "iPadOS", weight: "579 g" },
    variants: [
      { sku: "IPADP-M4-256", name: "256GB / Bạc", attributes: { storage: 256, color: "Bạc" }, price: 36490000, stock: 9, units: [{ serialNumber: "IPADPM4001" }] },
      { sku: "IPADP-M4-512", name: "512GB / Đen Không Gian", attributes: { storage: 512, color: "Đen Không Gian" }, price: 41990000, stock: 4 },
    ],
  },
  {
    name: "Samsung Galaxy S25 Ultra",
    slug: "galaxy-s25-ultra",
    description: "Galaxy S25 Ultra, S Pen đi kèm, camera 200MP.",
    category: "dien-thoai",
    brand: "samsung",
    baseSpecs: { cpu: "Snapdragon 8 Elite", gpu: "Adreno", display: "6.9\" Dynamic AMOLED 120Hz", battery: "5000 mAh", os: "Android", weight: "218 g" },
    variants: [
      { sku: "S25U-256-BLK", name: "256GB / Đen Titan", attributes: { storage: 256, color: "Đen Titan" }, price: 28990000, stock: 15, units: [{ imei: "359000250000001" }, { imei: "359000250000002" }] },
      { sku: "S25U-512-GRY", name: "512GB / Xám Titan", attributes: { storage: 512, color: "Xám Titan" }, price: 32990000, stock: 8 },
    ],
  },
  {
    name: "Apple AirPods Max USB-C",
    slug: "airpods-max",
    description: "Tai nghe chống ồn AirPods Max USB-C, Spatial Audio.",
    category: "phu-kien",
    brand: "apple",
    baseSpecs: { cpu: "Apple H1", display: "Không", battery: "20 giờ", os: "Không", weight: "385 g" },
    variants: [
      { sku: "APM-USBC-SAGE", name: "USB-C / Xanh Rêu", attributes: { color: "Xanh Rêu" }, price: 12490000, compareAtPrice: 14490000, stock: 9, units: [{ serialNumber: "H04LM992P10K" }] },
      { sku: "APM-USBC-MID", name: "USB-C / Đêm Thẳm", attributes: { color: "Đêm Thẳm" }, price: 12490000, stock: 7, units: [{ serialNumber: "H04LM992P10M" }] },
    ],
  },
];

async function main() {
  const passwordAdmin = await bcrypt.hash("Admin123!", 10);
  const passwordCustomer = await bcrypt.hash("Customer123!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@smartdevices.vn" },
    update: { passwordHash: passwordAdmin, role: Role.ADMIN, fullName: "Quản trị Smart Devices" },
    create: { email: "admin@smartdevices.vn", passwordHash: passwordAdmin, fullName: "Quản trị Smart Devices", role: Role.ADMIN, phone: "0901000001" },
  });
  const customer = await prisma.user.upsert({
    where: { email: "customer@smartdevices.vn" },
    update: { passwordHash: passwordCustomer, role: Role.CUSTOMER, fullName: "Nguyễn Minh Tuấn" },
    create: { email: "customer@smartdevices.vn", passwordHash: passwordCustomer, fullName: "Nguyễn Minh Tuấn", role: Role.CUSTOMER, phone: "0908456789" },
  });

  await prisma.address.upsert({
    where: { id: "seed-address-customer" },
    update: {},
    create: {
      id: "seed-address-customer",
      userId: customer.id,
      fullName: customer.fullName,
      phone: "0908456789",
      line1: "128 Nguyễn Huệ, Phường Bến Nghé",
      district: "Quận 1",
      city: "TP. Hồ Chí Minh",
      isDefault: true,
    },
  });

  const categories: { slug: string; name: string; type: CategoryType }[] = [
    { slug: "laptop", name: "Laptop", type: CategoryType.LAPTOP },
    { slug: "dien-thoai", name: "Điện thoại", type: CategoryType.PHONE },
    { slug: "tablet", name: "Tablet", type: CategoryType.TABLET },
    { slug: "phu-kien", name: "Phụ kiện", type: CategoryType.ACCESSORY },
  ];
  for (const category of categories) {
    await prisma.category.upsert({ where: { slug: category.slug }, update: { name: category.name, type: category.type }, create: category });
  }

  const brands = [
    { slug: "apple", name: "Apple" },
    { slug: "dell", name: "Dell" },
    { slug: "asus", name: "Asus" },
    { slug: "lenovo", name: "Lenovo" },
    { slug: "samsung", name: "Samsung" },
    { slug: "xiaomi", name: "Xiaomi" },
  ];
  for (const brand of brands) {
    await prisma.brand.upsert({ where: { slug: brand.slug }, update: { name: brand.name }, create: brand });
  }

  for (const item of products) {
    const category = await prisma.category.findUniqueOrThrow({ where: { slug: item.category } });
    const brand = await prisma.brand.findUniqueOrThrow({ where: { slug: item.brand } });
    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: { name: item.name, description: item.description, baseSpecs: item.baseSpecs, categoryId: category.id, brandId: brand.id, isPublished: true },
      create: { name: item.name, slug: item.slug, description: item.description, baseSpecs: item.baseSpecs, categoryId: category.id, brandId: brand.id },
    });
    for (const variant of item.variants) {
      const saved = await prisma.productVariant.upsert({
        where: { sku: variant.sku },
        update: { name: variant.name, attributes: variant.attributes, price: variant.price, compareAtPrice: variant.compareAtPrice, stock: variant.stock, productId: product.id },
        create: { productId: product.id, sku: variant.sku, name: variant.name, attributes: variant.attributes, price: variant.price, compareAtPrice: variant.compareAtPrice, stock: variant.stock },
      });
      for (const unit of variant.units ?? []) {
        const existing = await prisma.productUnit.findFirst({
          where: unit.imei ? { imei: unit.imei } : { serialNumber: unit.serialNumber },
        });
        if (!existing) {
          await prisma.productUnit.create({
            data: { variantId: saved.id, imei: unit.imei, serialNumber: unit.serialNumber, status: UnitStatus.IN_STOCK },
          });
        }
      }
    }
  }

  await importDummyJson(prisma);
  console.log(`Seed xong. Admin ${admin.email} / Admin123! — Khách ${customer.email} / Customer123!`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
