import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class StudentAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard(userId: string) {
    const [enrollments, progress, streak, xp, certificates] = await Promise.all([
      this.prisma.enrollment.findMany({
        where: { userId },
        include: {
          course: {
            select: { id: true, title: true, thumbnail: true, totalDuration: true, totalLessons: true },
          },
          _count: { select: { progress: true } },
        },
      }),
      this.prisma.progress.findMany({
        where: { userId, completed: true },
      }),
      this.prisma.streak.findUnique({ where: { userId } }),
      this.prisma.xPTransaction.aggregate({
        where: { userId },
        _sum: { amount: true },
      }),
      this.prisma.certificate.count({ where: { userId } }),
    ]);

    const totalLessons = enrollments.reduce((s, e) => s + (e.course.totalLessons || 0), 0);
    const completedLessons = progress.length;
    const totalLearningHours = Math.round(
      enrollments.reduce((s, e) => s + (e.course.totalDuration || 0), 0) / 3600,
    );
    const completedCourses = enrollments.filter((e) => e.completedAt).length;

    // Weekly activity
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weeklyActivity = await this.prisma.progress.findMany({
      where: {
        userId,
        completedAt: { gte: weekStart },
      },
    });

    return {
      totalEnrollments: enrollments.length,
      completedCourses,
      completedLessons,
      totalLessons,
      completionRate: totalLessons > 0
        ? Math.round((completedLessons / totalLessons) * 100)
        : 0,
      totalLearningHours,
      streak: streak?.currentCount || 0,
      totalXp: xp._sum.amount || 0,
      certificates,
      weeklyActivity: weeklyActivity.length,
      recentActivity: weeklyActivity.length,
    };
  }

  async getLearningTime(userId: string, days = 30) {
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const history = await this.prisma.watchHistory.findMany({
      where: { userId, watchedAt: { gte: startDate } },
      orderBy: { watchedAt: "asc" },
    });

    const dailyMap = new Map<string, number>();
    for (const entry of history) {
      const key = entry.watchedAt.toISOString().split("T")[0];
      dailyMap.set(key, (dailyMap.get(key) || 0) + entry.duration);
    }

    return Array.from(dailyMap.entries()).map(([date, minutes]) => ({
      date,
      minutes: Math.round(minutes / 60),
    }));
  }
}
