import { Type } from "class-transformer";
import { IsArray, IsEnum, IsInt, IsOptional, IsString, Min, MinLength, ValidateNested } from "class-validator";
import { OrderStatus } from "@prisma/client";

export class CreateOrderDto {
  @IsString()
  @MinLength(2)
  shippingName!: string;

  @IsString()
  @MinLength(8)
  shippingPhone!: string;

  @IsString()
  @MinLength(8)
  shippingAddress!: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  discount?: number;
}

export class UpdateOrderStatusDto {
  @IsEnum(OrderStatus)
  status!: OrderStatus;
}

export class AssignUnitItemDto {
  @IsString()
  orderItemId!: string;

  @IsArray()
  @IsString({ each: true })
  unitIds!: string[];
}

export class AssignUnitsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AssignUnitItemDto)
  assignments!: AssignUnitItemDto[];
}
