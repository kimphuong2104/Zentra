import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { OrderStatus, Prisma, UnitStatus } from "@prisma/client";
import { randomBytes } from "crypto";
import { PrismaService } from "../../prisma/prisma.service";
import { AssignUnitsDto, CreateOrderDto, UpdateOrderStatusDto } from "./dto";

const orderInclude = {
  items: { include: { units: true, review: true, variant: { select: { id: true, productId: true, product: { select: { slug: true } } } } } },
  payment: true,
} satisfies Prisma.OrderInclude;

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  listMine(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: orderInclude,
      orderBy: { createdAt: "desc" },
    });
  }

  async getMine(userId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({ where: { id: orderId, userId }, include: orderInclude });
    if (!order) throw new NotFoundException("Không tìm thấy đơn hàng");
    return order;
  }

  listAll() {
    return this.prisma.order.findMany({ include: { ...orderInclude, user: { select: { id: true, email: true, fullName: true } } }, orderBy: { createdAt: "desc" } });
  }

  async create(userId: string, idempotencyKey: string | undefined, dto: CreateOrderDto) {
    const key = idempotencyKey?.trim();
    if (!key) throw new BadRequestException("Thiếu header Idempotency-Key");
    try {
      return await this.prisma.$transaction((tx) => this.createInTransaction(tx, userId, key, dto));
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        const target = Array.isArray(error.meta?.target) ? error.meta.target.join(",") : String(error.meta?.target ?? "");
        if (target.includes("idempotencyKey")) {
          const existing = await this.prisma.order.findUnique({ where: { idempotencyKey: key }, include: orderInclude });
          if (existing?.userId === userId) return existing;
          throw new ConflictException("Idempotency-Key đã được dùng cho đơn khác");
        }
      }
      throw error;
    }
  }

  async updateStatus(orderId: string, dto: UpdateOrderStatusDto) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId }, include: orderInclude });
    if (!order) throw new NotFoundException("Không tìm thấy đơn hàng");
    if (order.status === dto.status) return order;
    if (dto.status === OrderStatus.CANCELLED) {
      if (order.status === OrderStatus.DELIVERED) {
        throw new BadRequestException("Không hủy đơn đã giao");
      }
      return this.prisma.$transaction(async (tx) => {
        const cancelled = await tx.order.updateMany({
          where: { id: orderId, status: order.status },
          data: { status: OrderStatus.CANCELLED },
        });
        if (cancelled.count === 0) throw new ConflictException("Trạng thái đơn vừa thay đổi, hãy tải lại");
        for (const item of order.items) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity }, version: { increment: 1 } },
          });
          await tx.product.update({
            where: { id: item.variant.productId },
            data: { soldCount: { decrement: item.quantity } },
          });
          await tx.productUnit.updateMany({
            where: { orderItemId: item.id },
            data: { status: UnitStatus.IN_STOCK, orderItemId: null },
          });
        }
        return tx.order.findUniqueOrThrow({ where: { id: orderId }, include: orderInclude });
      });
    }
    if ((dto.status === OrderStatus.PACKING || dto.status === OrderStatus.SHIPPING || dto.status === OrderStatus.DELIVERED) && order.status === OrderStatus.PENDING) {
      throw new BadRequestException("Đơn chưa được xác nhận thanh toán");
    }
    const unitStatus = dto.status === OrderStatus.PACKING ? UnitStatus.RESERVED : dto.status === OrderStatus.SHIPPING || dto.status === OrderStatus.DELIVERED ? UnitStatus.SOLD : undefined;
    return this.prisma.$transaction(async (tx) => {
      if (unitStatus) {
        await tx.productUnit.updateMany({
          where: { orderItemId: { in: order.items.map((item) => item.id) } },
          data: { status: unitStatus },
        });
      }
      return tx.order.update({ where: { id: orderId }, data: { status: dto.status }, include: orderInclude });
    });
  }

  async assignUnits(orderId: string, dto: AssignUnitsDto) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId }, include: orderInclude });
    if (!order) throw new NotFoundException("Không tìm thấy đơn hàng");
    if (order.status !== OrderStatus.CONFIRMED && order.status !== OrderStatus.PACKING && order.status !== OrderStatus.SHIPPING) {
      throw new BadRequestException("Chỉ gán IMEI/Serial khi đơn đang xác nhận, đóng gói hoặc giao hàng");
    }
    const nextStatus = order.status === OrderStatus.SHIPPING ? UnitStatus.SOLD : UnitStatus.RESERVED;
    await this.prisma.$transaction(async (tx) => {
      for (const assignment of dto.assignments) {
        const item = order.items.find((row) => row.id === assignment.orderItemId);
        if (!item) throw new NotFoundException("Không tìm thấy dòng đơn hàng");
        if (assignment.unitIds.length !== item.quantity) {
          throw new BadRequestException(`Dòng ${item.sku} cần đúng ${item.quantity} máy`);
        }
        const reserved = await tx.productUnit.updateMany({
          where: { id: { in: assignment.unitIds }, variantId: item.variantId, status: UnitStatus.IN_STOCK, orderItemId: null },
          data: { orderItemId: item.id, status: nextStatus },
        });
        if (reserved.count !== assignment.unitIds.length) {
          throw new ConflictException("IMEI/Serial không còn trong kho hoặc không thuộc đúng biến thể");
        }
      }
      if (order.status === OrderStatus.CONFIRMED) {
        await tx.order.update({ where: { id: orderId }, data: { status: OrderStatus.PACKING } });
      }
    });
    return this.prisma.order.findUniqueOrThrow({ where: { id: orderId }, include: orderInclude });
  }

  private async createInTransaction(tx: Prisma.TransactionClient, userId: string, key: string, dto: CreateOrderDto) {
    const existing = await tx.order.findUnique({ where: { idempotencyKey: key }, include: orderInclude });
    if (existing) {
      if (existing.userId !== userId) throw new ConflictException("Idempotency-Key đã được dùng cho đơn khác");
      return existing;
    }
    const cart = await tx.cartItem.findMany({
      where: { userId },
      include: { variant: { include: { product: true } } },
    });
    if (!cart.length) throw new BadRequestException("Giỏ hàng đang trống");

    const lines: Prisma.OrderItemCreateWithoutOrderInput[] = [];
    let subtotal = 0;
    for (const item of cart) {
      const variant = item.variant;
      const locked = await tx.productVariant.updateMany({
        where: { id: variant.id, version: variant.version, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity }, version: { increment: 1 } },
      });
      if (locked.count === 0) {
        throw new ConflictException(`Hết hàng hoặc tồn kho vừa thay đổi: ${variant.sku}`);
      }
      await tx.product.update({
        where: { id: variant.productId },
        data: { soldCount: { increment: item.quantity } },
      });
      subtotal += variant.price * item.quantity;
      lines.push({
        variant: { connect: { id: variant.id } },
        productName: variant.product.name,
        variantName: variant.name,
        sku: variant.sku,
        unitPrice: variant.price,
        quantity: item.quantity,
      });
    }
    const discount = Math.min(dto.discount ?? 0, subtotal);
    const order = await tx.order.create({
      data: {
        orderCode: this.orderCode(),
        idempotencyKey: key,
        userId,
        shippingName: dto.shippingName,
        shippingPhone: dto.shippingPhone,
        shippingAddress: dto.shippingAddress,
        subtotal,
        discount,
        total: subtotal - discount,
        items: { create: lines },
      },
      include: orderInclude,
    });
    await tx.cartItem.deleteMany({ where: { userId, variantId: { in: cart.map((item) => item.variantId) } } });
    return order;
  }

  private orderCode() {
    return `SD-${new Date().getFullYear()}-${randomBytes(3).toString("hex").toUpperCase()}`;
  }
}
