import { Body, Controller, Headers, Post, Req, UseGuards } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { Request } from "express";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { AuthUser } from "../../common/types/auth-user";
import { CreatePaymentDto, PaymentWebhookDto } from "./dto";
import { PaymentsService } from "./payments.service";

@Controller("payments")
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@CurrentUser() user: AuthUser, @Body() dto: CreatePaymentDto) {
    return this.payments.create(user.sub, dto);
  }

  @Post("webhook")
  webhook(
    @Headers("x-webhook-secret") secret: string | undefined,
    @Headers("x-webhook-signature") signature: string | undefined,
    @Body() dto: PaymentWebhookDto,
    @Req() request: Request,
  ) {
    const raw = (request.body ?? dto) as Prisma.InputJsonValue;
    return this.payments.webhook(secret, signature, dto, raw);
  }
}
