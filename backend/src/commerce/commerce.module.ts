import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { CommerceController } from "./commerce.controller";
import { CommerceService } from "./commerce.service";
import { CouponService } from "./coupon.service";
import { CartService } from "./cart.service";
import { AffiliateService } from "./affiliate.service";

@Module({
  imports: [PrismaModule],
  controllers: [CommerceController],
  providers: [CommerceService, CouponService, CartService, AffiliateService],
  exports: [CommerceService, CouponService, CartService],
})
export class CommerceModule {}
