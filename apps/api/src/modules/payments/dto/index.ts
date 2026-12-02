import { IsEnum, IsOptional, IsString } from "class-validator";
import { PaymentMethod } from "@prisma/client";

export class CreatePaymentDto {
  @IsString()
  orderId!: string;

  @IsEnum(PaymentMethod)
  method!: PaymentMethod;
}

export class PaymentWebhookDto {
  @IsString()
  transactionRef!: string;

  @IsOptional()
  @IsString()
  status?: string;
}
