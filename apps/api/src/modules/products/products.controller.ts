import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { Role } from "@prisma/client";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { CreateProductDto, CreateUnitsDto, ListProductsQuery, UpdateProductDto, UpdateVariantDto, VariantInputDto } from "./dto";
import { ProductsService } from "./products.service";

@Controller("products")
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list(@Query() query: ListProductsQuery) {
    return this.products.list(query);
  }

  @Get("manage")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  manage(@Query() query: ListProductsQuery) {
    return this.products.list(query, true);
  }

  @Get("categories")
  categories() {
    return this.products.categories();
  }

  @Get("brands")
  brands() {
    return this.products.brands();
  }

  @Get("variants/:variantId/units")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  units(@Param("variantId") variantId: string) {
    return this.products.listUnits(variantId);
  }

  @Get(":slug")
  detail(@Param("slug") slug: string) {
    return this.products.detail(slug);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateProductDto) {
    return this.products.create(dto);
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  update(@Param("id") id: string, @Body() dto: UpdateProductDto) {
    return this.products.update(id, dto);
  }

  @Post(":id/variants")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  addVariant(@Param("id") id: string, @Body() dto: VariantInputDto) {
    return this.products.addVariant(id, dto);
  }

  @Patch("variants/:variantId")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  updateVariant(@Param("variantId") variantId: string, @Body() dto: UpdateVariantDto) {
    return this.products.updateVariant(variantId, dto);
  }

  @Post("variants/:variantId/units")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  addUnits(@Param("variantId") variantId: string, @Body() dto: CreateUnitsDto) {
    return this.products.addUnits(variantId, dto);
  }
}
