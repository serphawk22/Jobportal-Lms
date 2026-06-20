import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [users, courses, enrollments, revenue, thirtyDayRevenue] = await Promise.all([
      db.user.count(),
      db.course.count(),
      db.enrollment.count(),
      db.order.aggregate({ _sum: { totalAmount: true }, where: { status: "COMPLETED" } }),
      db.order.aggregate({
        _sum: { totalAmount: true },
        where: {
          status: "COMPLETED",
          createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
      }),
    ]);

    return NextResponse.json({
      totalUsers: users,
      totalCourses: courses,
      totalEnrollments: enrollments,
      totalRevenue: revenue._sum.totalAmount || 0,
      thirtyDayRevenue: thirtyDayRevenue._sum.totalAmount || 0,
    });
  } catch (error) {
    console.error("[ADMIN_STATS_GET]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
