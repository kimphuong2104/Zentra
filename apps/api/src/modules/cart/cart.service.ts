import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { AddCartItemDto, UpdateCartItemDto } from "./dto";

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async get(userId: string) {
    const items = await this.prisma.cartItem.findMany({
      where: { userId },
      include: { variant: { include: { product: { include: { images: { take: 1 } } } } } },
      orderBy: { createdAt: "asc" },
    });
    const subtotal = items.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);
    return { items, subtotal, count: items.reduce((sum, item) => sum + item.quantity, 0) };
  }

  async add(userId: string, dto: AddCartItemDto) {
    const variant = await this.prisma.productVariant.findUnique({ where: { id: dto.variantId } });
    if (!variant) throw new NotFoundException("Không tìm thấy biến thể");
    const existing = await this.prisma.cartItem.findUnique({ where: { userId_variantId: { userId, variantId: dto.variantId } } });
    const nextQty = (existing?.quantity ?? 0) + dto.quantity;
    if (nextQty > variant.stock) throw new BadRequestException("Số lượng vượt quá tồn kho");
    if (existing) {
      return this.prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: nextQty } });
    }
    return this.prisma.cartItem.create({ data: { userId, variantId: dto.variantId, quantity: dto.quantity } });
  }

  async update(userId: string, itemId: string, dto: UpdateCartItemDto) {
    const item = await this.prisma.cartItem.findFirst({ where: { id: itemId, userId }, include: { variant: true } });
    if (!item) throw new NotFoundException("Không có món này trong giỏ");
    if (dto.quantity > item.variant.stock) throw new BadRequestException("Số lượng vượt quá tồn kho");
    return this.prisma.cartItem.update({ where: { id: itemId }, data: { quantity: dto.quantity } });
  }

  async remove(userId: string, itemId: string) {
    const item = await this.prisma.cartItem.findFirst({ where: { id: itemId, userId } });
    if (!item) throw new NotFoundException("Không có món này trong giỏ");
    await this.prisma.cartItem.delete({ where: { id: itemId } });
    return { success: true };
  }
}
