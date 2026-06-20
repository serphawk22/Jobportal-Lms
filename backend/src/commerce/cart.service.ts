import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async getCart(userId: string) {
    return this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            course: {
              include: {
                instructor: { select: { id: true, name: true, avatar: true } },
                category: true,
              },
            },
          },
        },
      },
    });
  }

  async addItem(userId: string, courseId: string) {
    let cart = await this.prisma.cart.findUnique({ where: { userId } });
    if (!cart) {
      cart = await this.prisma.cart.create({ data: { userId } });
    }

    const existing = await this.prisma.cartItem.findUnique({
      where: { cartId_courseId: { cartId: cart.id, courseId } },
    });
    if (existing) return cart;

    await this.prisma.cartItem.create({
      data: { cartId: cart.id, courseId },
    });

    return this.getCart(userId);
  }

  async removeItem(userId: string, courseId: string) {
    const cart = await this.prisma.cart.findUnique({ where: { userId } });
    if (!cart) return;

    await this.prisma.cartItem.deleteMany({
      where: { cartId: cart.id, courseId },
    });

    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    const cart = await this.prisma.cart.findUnique({ where: { userId } });
    if (!cart) return;
    await this.prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  }
}
