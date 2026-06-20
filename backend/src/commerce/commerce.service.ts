import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CouponService } from "./coupon.service";

@Injectable()
export class CommerceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly couponService: CouponService,
  ) {}

  async checkout(userId: string, couponCode?: string) {
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: { items: { include: { course: true } } },
    });

    if (!cart || cart.items.length === 0) {
      throw new Error("Cart is empty");
    }

    let totalAmount = cart.items.reduce((sum, item) => sum + item.course.price, 0);
    let discountAmount = 0;

    if (couponCode) {
      const coupon = await this.couponService.validate(couponCode, totalAmount);
      if (coupon) {
        discountAmount = coupon.discountAmount;
        totalAmount -= discountAmount;
        await this.couponService.use(couponCode);
      }
    }

    const order = await this.prisma.order.create({
      data: {
        userId,
        totalAmount,
        discountAmount,
        couponCode,
        status: "COMPLETED",
        paidAt: new Date(),
        items: {
          create: cart.items.map((item) => ({
            courseId: item.courseId,
            price: item.course.price,
          })),
        },
      },
    });

    // Create enrollments
    for (const item of cart.items) {
      await this.prisma.enrollment.create({
        data: {
          userId,
          courseId: item.courseId,
          source: "PURCHASE",
        },
      });
    }

    // Clear cart
    await this.prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

    return order;
  }

  async getOrders(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: {
        items: { include: { course: { select: { id: true, title: true, thumbnail: true } } } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async getOrder(id: string, userId: string) {
    return this.prisma.order.findFirst({
      where: { id, userId },
      include: { items: { include: { course: true } } },
    });
  }

  async requestRefund(orderId: string, userId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
    });
    if (!order) throw new Error("Order not found");
    if (order.status !== "COMPLETED") throw new Error("Order cannot be refunded");

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: "REFUNDED", refundedAt: new Date() },
    });
  }

  // ─── Wishlist ───

  async addToWishlist(userId: string, courseId: string) {
    // Wishlist uses the existing enrollment table with a flag
    // For simplicity, we store wishlist items as a user preference
    const existing = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });
    if (existing) return existing;

    return this.prisma.enrollment.create({
      data: { userId, courseId, source: "WISHLIST" },
    });
  }

  async removeFromWishlist(userId: string, courseId: string) {
    return this.prisma.enrollment.deleteMany({
      where: { userId, courseId, source: "WISHLIST" },
    });
  }

  async getWishlist(userId: string) {
    return this.prisma.enrollment.findMany({
      where: { userId, source: "WISHLIST" },
      include: {
        course: {
          include: {
            instructor: { select: { id: true, name: true, avatar: true } },
            category: true,
            _count: { select: { enrollments: true, lessons: true } },
          },
        },
      },
    });
  }
}
