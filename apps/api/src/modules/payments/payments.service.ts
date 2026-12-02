import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PaymentMethod, PaymentStatus, Prisma } from "@prisma/client";
import { createHmac, timingSafeEqual } from "crypto";
import { PrismaService } from "../../prisma/prisma.service";
import { CreatePaymentDto, PaymentWebhookDto } from "./dto";

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async create(userId: string, dto: CreatePaymentDto) {
    if (dto.method !== PaymentMethod.COD && dto.method !== PaymentMethod.VIETQR) {
      throw new BadRequestException("Hiện hỗ trợ COD và VietQR");
    }
    const order = await this.prisma.order.findFirst({ where: { id: dto.orderId, userId }, include: { payment: true } });
    if (!order) throw new NotFoundException("Không tìm thấy đơn hàng");
    if (order.status === "CANCELLED") throw new BadRequestException("Đơn đã hủy");
    if (order.payment) return this.present(order.payment, order.orderCode, order.total);
    const payment = await this.prisma.payment.create({
      data: {
        orderId: order.id,
        method: dto.method,
        amount: order.total,
        status: PaymentStatus.PENDING,
        transactionRef: dto.method === PaymentMethod.VIETQR ? `VQR-${order.orderCode}` : `COD-${order.orderCode}`,
      },
    });
    return this.present(payment, order.orderCode, order.total);
  }

  async webhook(secret: string | undefined, signature: string | undefined, dto: PaymentWebhookDto, raw: Prisma.InputJsonValue) {
    this.assertWebhook(secret, signature, raw);
    const payment = await this.prisma.payment.findUnique({ where: { transactionRef: dto.transactionRef }, include: { order: true } });
    if (!payment) throw new NotFoundException("Không tìm thấy giao dịch");
    if (payment.status === PaymentStatus.PAID) {
      return { idempotent: true, payment };
    }
    if (dto.status && dto.status !== "PAID") {
      const failed = await this.prisma.payment.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.FAILED, rawPayload: raw },
      });
      return { idempotent: false, payment: failed };
    }
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.payment.updateMany({
        where: { id: payment.id, status: PaymentStatus.PENDING },
        data: { status: PaymentStatus.PAID, rawPayload: raw },
      });
      if (updated.count === 0) {
        const current = await tx.payment.findUniqueOrThrow({ where: { id: payment.id } });
        return { idempotent: true, payment: current };
      }
      await tx.order.updateMany({
        where: { id: payment.orderId, status: "PENDING" },
        data: { status: "CONFIRMED" },
      });
      const current = await tx.payment.findUniqueOrThrow({ where: { id: payment.id }, include: { order: true } });
      return { idempotent: false, payment: current };
    });
  }

  private present(payment: { id: string; method: PaymentMethod; status: PaymentStatus; amount: number; transactionRef: string | null; orderId: string }, orderCode: string, amount: number) {
    return {
      payment,
      vietqr:
        payment.method === PaymentMethod.VIETQR
          ? {
              bank: "Vietcombank",
              accountNumber: "0123456789",
              accountName: "SMART DEVICES",
              amount,
              content: orderCode,
              transactionRef: payment.transactionRef,
            }
          : null,
    };
  }

  private assertWebhook(secret: string | undefined, signature: string | undefined, raw: Prisma.InputJsonValue) {
    const expected = this.config.get<string>("PAYMENT_WEBHOOK_SECRET");
    if (!expected || !secret || secret.length !== expected.length || !timingSafeEqual(Buffer.from(secret), Buffer.from(expected))) {
      throw new UnauthorizedException("Webhook không hợp lệ");
    }
    if (!signature) return;
    const digest = createHmac("sha256", expected).update(JSON.stringify(raw)).digest("hex");
    const left = Buffer.from(signature);
    const right = Buffer.from(digest);
    if (left.length !== right.length || !timingSafeEqual(left, right)) {
      throw new UnauthorizedException("Chữ ký webhook không hợp lệ");
    }
  }
}
