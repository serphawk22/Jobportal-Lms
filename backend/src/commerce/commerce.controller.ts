import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { CommerceService } from "./commerce.service";
import { CouponService } from "./coupon.service";
import { CartService } from "./cart.service";
import { AffiliateService } from "./affiliate.service";

@ApiTags("Commerce")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("commerce")
export class CommerceController {
  constructor(
    private readonly commerceService: CommerceService,
    private readonly couponService: CouponService,
    private readonly cartService: CartService,
    private readonly affiliateService: AffiliateService,
  ) {}

  // ─── Cart ───
  @Get("cart")
  @Roles("STUDENT")
  getCart(@CurrentUser("id") userId: string) {
    return this.cartService.getCart(userId);
  }

  @Post("cart/items/:courseId")
  @Roles("STUDENT")
  addToCart(@Param("courseId") courseId: string, @CurrentUser("id") userId: string) {
    return this.cartService.addItem(userId, courseId);
  }

  @Delete("cart/items/:courseId")
  @Roles("STUDENT")
  removeFromCart(@Param("courseId") courseId: string, @CurrentUser("id") userId: string) {
    return this.cartService.removeItem(userId, courseId);
  }

  // ─── Checkout ───
  @Post("checkout")
  @Roles("STUDENT")
  checkout(@Body("couponCode") couponCode: string, @CurrentUser("id") userId: string) {
    return this.commerceService.checkout(userId, couponCode);
  }

  // ─── Orders ───
  @Get("orders")
  @Roles("STUDENT", "ADMIN")
  getOrders(@CurrentUser("id") userId: string) {
    return this.commerceService.getOrders(userId);
  }

  @Get("orders/:id")
  @Roles("STUDENT", "ADMIN")
  getOrder(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.commerceService.getOrder(id, userId);
  }

  @Post("orders/:id/refund")
  @Roles("STUDENT")
  requestRefund(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.commerceService.requestRefund(id, userId);
  }

  // ─── Coupons ───
  @Post("coupons/validate")
  @Roles("STUDENT")
  validateCoupon(@Body() dto: { code: string; amount: number }) {
    return this.couponService.validate(dto.code, dto.amount);
  }

  @Post("coupons")
  @Roles("INSTRUCTOR", "ADMIN")
  createCoupon(@Body() dto: any, @CurrentUser("id") userId: string) {
    return this.couponService.create({ ...dto, createdById: userId });
  }

  // ─── Wishlist ───
  @Get("wishlist")
  @Roles("STUDENT")
  getWishlist(@CurrentUser("id") userId: string) {
    return this.commerceService.getWishlist(userId);
  }

  @Post("wishlist/:courseId")
  @Roles("STUDENT")
  addWishlist(@Param("courseId") courseId: string, @CurrentUser("id") userId: string) {
    return this.commerceService.addToWishlist(userId, courseId);
  }

  @Delete("wishlist/:courseId")
  @Roles("STUDENT")
  removeWishlist(@Param("courseId") courseId: string, @CurrentUser("id") userId: string) {
    return this.commerceService.removeFromWishlist(userId, courseId);
  }

  // ─── Affiliate ───
  @Post("affiliate/enroll")
  @Roles("STUDENT", "INSTRUCTOR")
  enrollAffiliate(@CurrentUser("id") userId: string) {
    return this.affiliateService.enroll(userId);
  }

  @Get("affiliate/stats")
  @Roles("STUDENT", "INSTRUCTOR")
  affiliateStats(@CurrentUser("id") userId: string) {
    return this.affiliateService.getStats(userId);
  }

  @Get("affiliate/referrals")
  @Roles("STUDENT", "INSTRUCTOR")
  affiliateReferrals(@CurrentUser("id") userId: string) {
    return this.affiliateService.getReferrals(userId);
  }
}
