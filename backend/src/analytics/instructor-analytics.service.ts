import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class InstructorAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard(instructorId: string) {
    const courses = await this.prisma.course.findMany({
      where: { instructorId },
      include: {
        _count: { select: { enrollments: true, reviews: true, sections: true } },
        reviews: { select: { rating: true } },
      },
    });

    const totalEnrollments = courses.reduce((s, c) => s + c._count.enrollments, 0);
    const totalReviews = courses.reduce((s, c) => s + c._count.reviews, 0);
    const totalRevenue = await this.prisma.orderItem.aggregate({
      where: { course: { instructorId } },
      _sum: { price: true },
    });

    // Enrollment trends (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentEnrollments = await this.prisma.enrollment.count({
      where: {
        course: { instructorId },
        enrolledAt: { gte: thirtyDaysAgo },
      },
    });

    // Average rating
    const allRatings = courses.flatMap((c) => c.reviews.map((r) => r.rating));
    const avgRating =
      allRatings.length > 0
        ? Math.round((allRatings.reduce((s, r) => s + r, 0) / allRatings.length) * 10) / 10
        : 0;

    // Student retention
    const coursesWithProgress = await Promise.all(
      courses.map(async (course) => {
        const totalEnrolled = course._count.enrollments;
        const withProgress = await this.prisma.progress.count({
          where: { lesson: { section: { courseId: course.id } }, completed: true },
          distinct: ["userId"],
        });
        return {
          id: course.id,
          title: course.title,
          enrolled: totalEnrolled,
          active: withProgress,
          retentionRate: totalEnrolled > 0
            ? Math.round((withProgress / totalEnrolled) * 100)
            : 0,
        };
      }),
    );

    return {
      totalCourses: courses.length,
      totalEnrollments,
      totalReviews,
      totalRevenue: totalRevenue._sum.price || 0,
      avgRating,
      recentEnrollments,
      courses: coursesWithProgress,
    };
  }

  async getRevenueChart(instructorId: string, days = 30) {
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const orders = await this.prisma.orderItem.findMany({
      where: {
        course: { instructorId },
        order: { paidAt: { gte: startDate }, status: "COMPLETED" },
      },
      include: { order: { select: { paidAt: true } } },
      orderBy: { order: { paidAt: "asc" } },
    });

    const dailyMap = new Map<string, number>();
    for (const item of orders) {
      const key = item.order.paidAt?.toISOString().split("T")[0] || "";
      dailyMap.set(key, (dailyMap.get(key) || 0) + item.price);
    }

    return Array.from(dailyMap.entries()).map(([date, revenue]) => ({
      date,
      revenue,
    }));
  }
}
