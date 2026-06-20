import { Controller, Post, Get, UseGuards, Req, Body, Headers } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { OrdersService } from "./orders.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Request } from "express";

@ApiTags("Orders")
@Controller("orders")
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post("checkout")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create Stripe checkout session" })
  checkout(@Req() req: Request, @Body("courseIds") courseIds: string[]) {
    return this.ordersService.createCheckoutSession(
      (req.user as any).id,
      (req.user as any).email,
      courseIds
    );
  }

  @Post("webhook")
  @ApiOperation({ summary: "Stripe webhook handler" })
  handleWebhook(
    @Body() body: any,
    @Headers("stripe-signature") signature: string
  ) {
    return this.ordersService.handleWebhook(body, signature);
  }

  @Get("my")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get my orders" })
  getMyOrders(@Req() req: Request) {
    return this.ordersService.getUserOrders((req.user as any).id);
  }
}
