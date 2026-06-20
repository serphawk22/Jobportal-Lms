import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AdminAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard() {
    const [
      users,
      courses,
      orders,
      enrollments,
      topCourses,
      topInstructors,
    ] = await Promise.all([
      this.prisma.user.groupBy({
        by: ["role"],
        _count: true,
      }),
      this.prisma.course.groupBy({
        by: ["status"],
        _count: true,
      }),
      this.prisma.order.groupBy({
        by: ["status"],
        _sum: { totalAmount: true },
        _count: true,
      }),
      this.prisma.enrollment.count(),
      this.prisma.course.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { enrollments: { _count: "desc" } },
        take: 10,
        include: {
          instructor: { select: { id: true, name: true } },
          _count: { select: { enrollments: true } },
        },
      }),
      this.prisma.user.findMany({
        where: { role: "INSTRUCTOR" },
        include: {
          _count: { select: { courses: true } },
          courses: { select: { enrollments: true } },
        },
        orderBy: { courses: { _count: "desc" } },
        take: 10,
      }),
    ]);

    const totalRevenue = orders
      .filter((o) => o.status === "COMPLETED")
      .reduce((s, o) => s + (o._sum.totalAmount || 0), 0);

    return {
      users: Object.fromEntries(users.map((u) => [u.role, u._count])),
      totalUsers: users.reduce((s, u) => s + u._count, 0),
      courses: Object.fromEntries(courses.map((c) => [c.status, c._count])),
      totalCourses: courses.reduce((s, c) => s + c._count, 0),
      orders: Object.fromEntries(orders.map((o) => [o.status, o._count])),
      totalRevenue,
      totalEnrollments: enrollments,
      topCourses,
      topInstructors: topInstructors.map((i) => ({
        id: i.id,
        name: i.name,
        totalCourses: i._count.courses,
        totalStudents: i.courses.reduce((s, c) => s + c.enrollments.length, 0),
      })),
    };
  }

  async getRevenueReport(startDate: Date, endDate: Date) {
    const orders = await this.prisma.order.findMany({
      where: {
        status: "COMPLETED",
        paidAt: { gte: startDate, lte: endDate },
      },
      include: { items: true },
    });

    const totalRevenue = orders.reduce((s, o) => s + o.totalAmount, 0);
    const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;

    return {
      period: { startDate, endDate },
      totalOrders: orders.length,
      totalRevenue,
      avgOrderValue,
    };
  }
}
