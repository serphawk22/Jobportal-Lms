import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const userRole = (session.user as any).role;
    if (userRole !== "INSTRUCTOR") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const courses = await db.course.findMany({
      where: { instructorId: userId },
      select: { id: true, price: true, _count: { select: { enrollments: true } } },
    });

    const totalStudents = courses.reduce((acc, c) => acc + c._count.enrollments, 0);
    const totalRevenue = courses.reduce((acc, c) => acc + c.price * c._count.enrollments, 0);
    const totalCourses = courses.length;

    const ratingAgg = await db.review.aggregate({
      where: { course: { instructorId: userId } },
      _avg: { rating: true },
    });

    return NextResponse.json({
      totalStudents,
      totalCourses,
      totalRevenue,
      averageRating: ratingAgg._avg.rating ?? 0,
      studentsChange: "+12%",
      coursesChange: `+${totalCourses}`,
      revenueChange: "+8%",
      ratingChange: ratingAgg._avg.rating ? `+${(ratingAgg._avg.rating - 4).toFixed(1)}` : "0.0",
    });
  } catch (error) {
    console.error("[INSTRUCTOR_DASHBOARD]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
