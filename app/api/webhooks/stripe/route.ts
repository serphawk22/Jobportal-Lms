import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature" },
      { status: 400 }
    );
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("[STRIPE_WEBHOOK] Invalid signature", err);
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as any;
        const { orderId, userId } = session.metadata;

        if (!orderId || !userId) {
          console.error("[STRIPE_WEBHOOK] Missing metadata");
          return NextResponse.json({ received: true });
        }

        const order = await db.order.findUnique({
          where: { id: orderId },
          include: { items: true },
        });

        if (!order) {
          console.error("[STRIPE_WEBHOOK] Order not found", orderId);
          return NextResponse.json({ received: true });
        }

        await db.$transaction(async (tx) => {
          await tx.order.update({
            where: { id: orderId },
            data: { status: "COMPLETED" },
          });

          for (const item of order.items) {
            const existing = await tx.enrollment.findUnique({
              where: {
                userId_courseId: {
                  userId,
                  courseId: item.courseId,
                },
              },
            });

            if (!existing) {
              await tx.enrollment.create({
                data: {
                  userId,
                  courseId: item.courseId,
                },
              });
            }
          }
        });

        break;
      }

      case "checkout.session.expired": {
        const expiredSession = event.data.object as any;
        const { orderId } = expiredSession.metadata;

        if (orderId) {
          await db.order.update({
            where: { id: orderId },
            data: { status: "FAILED" },
          });
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[STRIPE_WEBHOOK]", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}
