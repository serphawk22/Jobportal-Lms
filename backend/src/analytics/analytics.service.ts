import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getPlatformStats() {
    const [
      totalUsers,
      totalCourses,
      totalEnrollments,
      totalRevenue,
      activeUsers30d,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.course.count({ where: { status: "PUBLISHED" } }),
      this.prisma.enrollment.count(),
      this.prisma.order.aggregate({
        where: { status: "COMPLETED" },
        _sum: { totalAmount: true },
      }),
      this.prisma.user.count({
        where: {
          enrollments: {
            some: { lastAccessedAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
          },
        },
      }),
    ]);

    return {
      totalUsers,
      totalCourses,
      totalEnrollments,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      activeUsers30d,
    };
  }

  async getRevenueChart(days = 30) {
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const orders = await this.prisma.order.findMany({
      where: { paidAt: { gte: startDate }, status: "COMPLETED" },
      orderBy: { paidAt: "asc" },
    });

    const dailyMap = new Map<string, number>();
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      dailyMap.set(date.toISOString().split("T")[0], 0);
    }

    for (const order of orders) {
      if (!order.paidAt) continue;
      const key = order.paidAt.toISOString().split("T")[0];
      dailyMap.set(key, (dailyMap.get(key) || 0) + order.totalAmount);
    }

    return Array.from(dailyMap.entries()).map(([date, revenue]) => ({
      date,
      revenue,
    }));
  }

  async getUserGrowth(days = 30) {
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const users = await this.prisma.user.findMany({
      where: { createdAt: { gte: startDate } },
      orderBy: { createdAt: "asc" },
    });

    const dailyMap = new Map<string, number>();
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      dailyMap.set(date.toISOString().split("T")[0], 0);
    }

    for (const user of users) {
      const key = user.createdAt.toISOString().split("T")[0];
      dailyMap.set(key, (dailyMap.get(key) || 0) + 1);
    }

    return Array.from(dailyMap.entries()).map(([date, count]) => ({
      date,
      count,
    }));
  }
}
