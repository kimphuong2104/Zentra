import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateProductDto, CreateUnitsDto, ListProductsQuery, UpdateProductDto, UpdateVariantDto, VariantInputDto } from "./dto";

const listInclude = {
  brand: true,
  category: true,
  images: { orderBy: { sortOrder: "asc" as const }, take: 1 },
  variants: { orderBy: { price: "asc" as const } },
} satisfies Prisma.ProductInclude;

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListProductsQuery, includeHidden = false) {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 12, 48);
    const where = this.buildWhere(query, includeHidden);
    const total = await this.prisma.product.count({ where });
    const orderBy = this.orderBy(query.sort);
    const priceSort = query.sort === "price_asc" || query.sort === "price_desc";
    const rows = await this.prisma.product.findMany({
      where,
      include: listInclude,
      orderBy,
      skip: priceSort ? undefined : (page - 1) * limit,
      take: priceSort ? 500 : limit,
    });
    const sorted =
      query.sort === "price_asc" || query.sort === "price_desc"
        ? [...rows].sort((a, b) => {
            const left = a.variants[0]?.price ?? 0;
            const right = b.variants[0]?.price ?? 0;
            return query.sort === "price_asc" ? left - right : right - left;
          })
        : rows;
    const data = query.sort === "price_asc" || query.sort === "price_desc" ? sorted.slice((page - 1) * limit, page * limit) : sorted;
    return { data: data.map((item) => this.toCard(item)), meta: { page, limit, total } };
  }

  categories() {
    return this.prisma.category.findMany({ orderBy: { name: "asc" } });
  }

  brands() {
    return this.prisma.brand.findMany({ orderBy: { name: "asc" } });
  }

  listUnits(variantId: string) {
    return this.prisma.productUnit.findMany({
      where: { variantId, status: "IN_STOCK" },
      orderBy: { createdAt: "asc" },
    });
  }

  async detail(slug: string) {
    const product = await this.prisma.product.findFirst({
      where: { slug, isPublished: true },
      include: {
        brand: true,
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { price: "asc" }, include: { units: { where: { status: "IN_STOCK" }, select: { id: true, status: true } } } },
        reviews: { orderBy: { createdAt: "desc" }, take: 20, include: { user: { select: { fullName: true } } } },
      },
    });
    if (!product) throw new NotFoundException("Không tìm thấy sản phẩm");
    return product;
  }

  async create(dto: CreateProductDto) {
    return this.prisma.product.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
        categoryId: dto.categoryId,
        brandId: dto.brandId,
        baseSpecs: dto.baseSpecs as Prisma.InputJsonValue,
        isPublished: dto.isPublished ?? true,
        images: dto.images ? { create: dto.images } : undefined,
        variants: { create: dto.variants.map((variant) => this.variantData(variant)) },
      },
      include: { variants: true, images: true },
    });
  }

  async update(id: string, dto: UpdateProductDto) {
    await this.ensureProduct(id);
    return this.prisma.product.update({
      where: { id },
      data: {
        ...dto,
        baseSpecs: dto.baseSpecs as Prisma.InputJsonValue | undefined,
      },
    });
  }

  async addVariant(productId: string, dto: VariantInputDto) {
    await this.ensureProduct(productId);
    return this.prisma.productVariant.create({ data: { productId, ...this.variantData(dto) } });
  }

  async updateVariant(variantId: string, dto: UpdateVariantDto) {
    const variant = await this.prisma.productVariant.findUnique({ where: { id: variantId } });
    if (!variant) throw new NotFoundException("Không tìm thấy biến thể");
    return this.prisma.productVariant.update({
      where: { id: variantId },
      data: {
        name: dto.name,
        attributes: dto.attributes as Prisma.InputJsonValue | undefined,
        price: dto.price,
        compareAtPrice: dto.compareAtPrice,
        stock: dto.stock,
        version: { increment: 1 },
      },
    });
  }

  async addUnits(variantId: string, dto: CreateUnitsDto) {
    const variant = await this.prisma.productVariant.findUnique({ where: { id: variantId } });
    if (!variant) throw new NotFoundException("Không tìm thấy biến thể");
    const created = await this.prisma.$transaction(
      dto.units.map((unit) =>
        this.prisma.productUnit.create({
          data: {
            variantId,
            imei: unit.imei,
            serialNumber: unit.serialNumber,
            warrantyUntil: unit.warrantyUntil ? new Date(unit.warrantyUntil) : undefined,
          },
        }),
      ),
    );
    await this.prisma.productVariant.update({
      where: { id: variantId },
      data: { stock: { increment: created.length }, version: { increment: 1 } },
    });
    return { added: created.length, units: created };
  }

  private buildWhere(query: ListProductsQuery, includeHidden: boolean): Prisma.ProductWhereInput {
    const variantFilter: Prisma.ProductVariantWhereInput = {};
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      variantFilter.price = { gte: query.minPrice, lte: query.maxPrice };
    }
    if (query.ram !== undefined) {
      variantFilter.attributes = { path: ["ram"], equals: query.ram };
    }
    return {
      isPublished: includeHidden ? undefined : true,
      category: query.category ? { slug: query.category } : undefined,
      brand: query.brand ? { slug: query.brand } : undefined,
      baseSpecs: query.cpu ? { path: ["cpu"], string_contains: query.cpu } : undefined,
      variants: Object.keys(variantFilter).length ? { some: variantFilter } : undefined,
      OR: query.q
        ? [
            { name: { contains: query.q, mode: "insensitive" } },
            { description: { contains: query.q, mode: "insensitive" } },
          ]
        : undefined,
    };
  }

  private orderBy(sort?: ListProductsQuery["sort"]): Prisma.ProductOrderByWithRelationInput {
    if (sort === "bestseller") return { soldCount: "desc" };
    return { createdAt: "desc" };
  }

  private variantData(variant: VariantInputDto) {
    return {
      sku: variant.sku,
      name: variant.name,
      attributes: variant.attributes as Prisma.InputJsonValue,
      price: variant.price,
      compareAtPrice: variant.compareAtPrice,
      stock: variant.stock,
    };
  }

  private toCard(product: Prisma.ProductGetPayload<{ include: typeof listInclude }>) {
    const cheapest = product.variants[0];
    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      baseSpecs: product.baseSpecs,
      ratingAvg: product.ratingAvg,
      reviewCount: product.reviewCount,
      soldCount: product.soldCount,
      isPublished: product.isPublished,
      brand: product.brand,
      category: product.category,
      image: product.images[0] ?? null,
      priceFrom: cheapest?.price ?? null,
      compareAtPrice: cheapest?.compareAtPrice ?? null,
      stock: product.variants.reduce((sum, variant) => sum + variant.stock, 0),
      variants: product.variants,
    };
  }

  private async ensureProduct(id: string) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new NotFoundException("Không tìm thấy sản phẩm");
    return product;
  }
}
