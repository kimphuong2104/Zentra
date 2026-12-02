import { Body, Controller, Get, Headers, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { Role } from "@prisma/client";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { AuthUser } from "../../common/types/auth-user";
import { AssignUnitsDto, CreateOrderDto, UpdateOrderStatusDto } from "./dto";
import { OrdersService } from "./orders.service";

@Controller("orders")
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  create(@CurrentUser() user: AuthUser, @Headers("idempotency-key") idempotencyKey: string | undefined, @Body() dto: CreateOrderDto) {
    return this.orders.create(user.sub, idempotencyKey, dto);
  }

  @Get()
  mine(@CurrentUser() user: AuthUser) {
    return this.orders.listMine(user.sub);
  }

  @Get("manage")
  @Roles(Role.ADMIN)
  manage() {
    return this.orders.listAll();
  }

  @Get(":id")
  one(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.orders.getMine(user.sub, id);
  }

  @Patch(":id/status")
  @Roles(Role.ADMIN)
  status(@Param("id") id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.orders.updateStatus(id, dto);
  }

  @Post(":id/units")
  @Roles(Role.ADMIN)
  units(@Param("id") id: string, @Body() dto: AssignUnitsDto) {
    return this.orders.assignUnits(id, dto);
  }
}
