import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service";
import Stripe from "stripe";

@Injectable()
export class OrdersService {
  private stripe: Stripe;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService
  ) {
    this.stripe = new Stripe(configService.get<string>("STRIPE_SECRET_KEY")!, {
      apiVersion: "2023-10-16",
    });
  }

  async createCheckoutSession(userId: string, email: string, courseIds: string[]) {
    const courses = await this.prisma.course.findMany({
      where: { id: { in: courseIds }, status: "PUBLISHED" },
    });

    if (courses.length !== courseIds.length) {
      throw new NotFoundException("One or more courses not found");
    }

    const totalAmount = courses.reduce((acc, c) => acc + c.price, 0);

    const order = await this.prisma.order.create({
      data: {
        userId,
        totalAmount,
        items: {
          create: courses.map((c) => ({ courseId: c.id, price: c.price })),
        },
      },
    });

    const lineItems = courses.map((course) => ({
      price_data: {
        currency: "usd",
        product_data: { name: course.title },
        unit_amount: Math.round(course.price * 100),
      },
      quantity: 1,
    }));

    const session = await this.stripe.checkout.sessions.create({
      customer_email: email,
      line_items: lineItems,
      mode: "payment",
      success_url: `${this.configService.get<string>("FRONTEND_URL")}/dashboard?success=true`,
      cancel_url: `${this.configService.get<string>("FRONTEND_URL")}/checkout?canceled=true`,
      metadata: { orderId: order.id, userId },
    });

    await this.prisma.order.update({
      where: { id: order.id },
      data: { stripeSessionId: session.id },
    });

    return { url: session.url };
  }

  async handleWebhook(body: any, signature: string) {
    try {
      const event = this.stripe.webhooks.constructEvent(
        typeof body === "string" ? body : JSON.stringify(body),
        signature,
        this.configService.get<string>("STRIPE_WEBHOOK_SECRET")!
      );

      if (event.type === "checkout.session.completed") {
        const session = event.data.object as any;
        const { orderId, userId } = session.metadata;

        const order = await this.prisma.order.findUnique({
          where: { id: orderId },
          include: { items: true },
        });

        if (order) {
          await this.prisma.$transaction(async (tx) => {
            await tx.order.update({
              where: { id: orderId },
              data: { status: "COMPLETED" },
            });

            for (const item of order.items) {
              const existing = await tx.enrollment.findUnique({
                where: {
                  userId_courseId: { userId, courseId: item.courseId },
                },
              });

              if (!existing) {
                await tx.enrollment.create({
                  data: { userId, courseId: item.courseId },
                });
              }
            }
          });
        }
      }

      return { received: true };
    } catch (err) {
      throw new BadRequestException("Webhook error");
    }
  }

  async getUserOrders(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            course: { select: { id: true, title: true, slug: true, thumbnail: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }
}
