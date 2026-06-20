import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class CouponService {
  constructor(private readonly prisma: PrismaService) {}

  async validate(
    code: string,
    totalAmount: number,
  ): Promise<{ discountAmount: number } | null> {
    const coupon = await this.prisma.coupon.findUnique({ where: { code } });
    if (!coupon || !coupon.isActive) return null;

    const now = new Date();
    if (now < coupon.validFrom || now > coupon.validUntil) return null;

    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) return null;
    if (coupon.minPurchase && totalAmount < coupon.minPurchase) return null;

    let discountAmount =
      coupon.discountType === "PERCENTAGE"
        ? totalAmount * (coupon.discountValue / 100)
        : coupon.discountValue;

    if (coupon.maxDiscount) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscount);
    }

    return { discountAmount: Math.round(discountAmount * 100) / 100 };
  }

  async use(code: string) {
    return this.prisma.coupon.update({
      where: { code },
      data: { usedCount: { increment: 1 } },
    });
  }

  async create(data: any) {
    return this.prisma.coupon.create({ data });
  }

  async findAll(instructorId?: string) {
    return this.prisma.coupon.findMany({
      where: instructorId ? { instructorId } : {},
      orderBy: { createdAt: "desc" },
    });
  }
}
