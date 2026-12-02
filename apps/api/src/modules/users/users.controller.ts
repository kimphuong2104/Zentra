import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { AuthUser } from "../../common/types/auth-user";
import { CreateAddressDto } from "./dto";
import { UsersService } from "./users.service";

@Controller("users")
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get("me")
  me(@CurrentUser() user: AuthUser) {
    return this.users.me(user.sub);
  }

  @Get("me/addresses")
  addresses(@CurrentUser() user: AuthUser) {
    return this.users.addresses(user.sub);
  }

  @Post("me/addresses")
  addAddress(@CurrentUser() user: AuthUser, @Body() dto: CreateAddressDto) {
    return this.users.addAddress(user.sub, dto);
  }

  @Patch("me/addresses/:id/default")
  setDefault(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.users.setDefault(user.sub, id);
  }
}
