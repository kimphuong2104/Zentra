import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { OrderStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateReviewDto } from "./dto";

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateReviewDto) {
    const item = await this.prisma.orderItem.findUnique({
      where: { id: dto.orderItemId },
      include: { order: true, variant: true, review: true },
    });
    if (!item || item.order.userId !== userId) throw new NotFoundException("Không tìm thấy sản phẩm trong đơn đã mua");
    if (item.order.status !== OrderStatus.DELIVERED) {
      throw new BadRequestException("Chỉ đánh giá sau khi đơn đã giao thành công");
    }
    if (item.review) throw new ConflictException("Dòng đơn này đã được đánh giá");
    const productId = item.variant.productId;
    return this.prisma.$transaction(async (tx) => {
      const review = await tx.review.create({
        data: {
          userId,
          productId,
          orderItemId: item.id,
          rating: dto.rating,
          comment: dto.comment,
        },
      });
      const stats = await tx.review.aggregate({
        where: { productId },
        _avg: { rating: true },
        _count: { _all: true },
      });
      await tx.product.update({
        where: { id: productId },
        data: { ratingAvg: stats._avg.rating ?? 0, reviewCount: stats._count._all },
      });
      return review;
    });
  }
}
