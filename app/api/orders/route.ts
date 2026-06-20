import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const body = await req.json();
    const { courseIds } = body;

    if (!courseIds || !Array.isArray(courseIds) || courseIds.length === 0) {
      return NextResponse.json(
        { error: "Course IDs required" },
        { status: 400 }
      );
    }

    const courses = await db.course.findMany({
      where: {
        id: { in: courseIds },
        status: "PUBLISHED",
      },
    });

    if (courses.length !== courseIds.length) {
      return NextResponse.json(
        { error: "One or more courses not found" },
        { status: 404 }
      );
    }

    const totalAmount = courses.reduce((acc, c) => acc + c.price, 0);

    if (totalAmount === 0) {
      return NextResponse.json({ url: null, error: "Free courses don't need payment" });
    }

    const order = await db.order.create({
      data: {
        userId,
        totalAmount,
        status: "PENDING",
        items: {
          create: courses.map((c) => ({
            courseId: c.id,
            price: c.price,
          })),
        },
      },
    });

    const lineItems = courses.map((course) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: course.title,
        },
        unit_amount: Math.round(course.price * 100),
      },
      quantity: 1,
    }));

    const stripeSession = await stripe.checkout.sessions.create({
      customer_email: session.user.email!,
      line_items: lineItems,
      mode: "payment",
      success_url: `${process.env.NEXTAUTH_URL}/dashboard?success=true`,
      cancel_url: `${process.env.NEXTAUTH_URL}/checkout?canceled=true`,
      metadata: {
        orderId: order.id,
        userId,
      },
    });

    await db.order.update({
      where: { id: order.id },
      data: { stripeSessionId: stripeSession.id },
    });

    return NextResponse.json({ url: stripeSession.url });
  } catch (error) {
    console.error("[ORDERS_POST]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
