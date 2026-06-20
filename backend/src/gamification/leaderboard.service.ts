import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class LeaderboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getLeaderboard(period: "WEEKLY" | "MONTHLY" | "ALL_TIME", limit = 50) {
    return this.prisma.leaderboardEntry.findMany({
      where: { period },
      orderBy: { rank: "asc" },
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
            headline: true,
          },
        },
      },
    });
  }

  async getUserRank(userId: string, period: "WEEKLY" | "MONTHLY" | "ALL_TIME") {
    return this.prisma.leaderboardEntry.findUnique({
      where: { userId_period: { userId, period } },
    });
  }

  async getTopInCourse(courseId: string, limit = 10) {
    const enrollments = await this.prisma.enrollment.findMany({
      where: { courseId, completedAt: { not: null } },
      orderBy: { progress: "desc" },
      take: limit,
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
    });

    return enrollments.map((e, index) => ({
      rank: index + 1,
      user: e.user,
      progress: e.progress,
      completedAt: e.completedAt,
    }));
  }
}
