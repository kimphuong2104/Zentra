import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { AuthUser } from "../../common/types/auth-user";
import { CartService } from "./cart.service";
import { AddCartItemDto, UpdateCartItemDto } from "./dto";

@Controller("cart")
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Get()
  get(@CurrentUser() user: AuthUser) {
    return this.cart.get(user.sub);
  }

  @Post("items")
  add(@CurrentUser() user: AuthUser, @Body() dto: AddCartItemDto) {
    return this.cart.add(user.sub, dto);
  }

  @Patch("items/:id")
  update(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() dto: UpdateCartItemDto) {
    return this.cart.update(user.sub, id, dto);
  }

  @Delete("items/:id")
  remove(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.cart.remove(user.sub, id);
  }
}
