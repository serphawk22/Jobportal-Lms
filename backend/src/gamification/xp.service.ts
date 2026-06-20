import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

const XP_REWARDS: Record<string, number> = {
  LESSON_COMPLETED: 10,
  COURSE_COMPLETED: 100,
  QUIZ_PASSED: 25,
  STREAK_BONUS: 50,
  BADGE_EARNED: 75,
  REVIEW_WRITTEN: 15,
  DAILY_LOGIN: 5,
  FORUM_POST: 10,
  FORUM_ANSWER: 20,
};

@Injectable()
export class XpService {
  constructor(private readonly prisma: PrismaService) {}

  async award(userId: string, reason: string, metadata?: any): Promise<number> {
    const amount = XP_REWARDS[reason] || 10;

    await this.prisma.xPTransaction.create({
      data: { userId, amount, reason, metadata },
    });

    // Update leaderboard entry
    await this.updateLeaderboardScore(userId);

    return amount;
  }

  async getBalance(userId: string): Promise<number> {
    const result = await this.prisma.xPTransaction.aggregate({
      where: { userId },
      _sum: { amount: true },
    });
    return result._sum.amount || 0;
  }

  async getHistory(userId: string, limit = 50) {
    return this.prisma.xPTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  private async updateLeaderboardScore(userId: string) {
    const totalXp = await this.getBalance(userId);

    // Upsert weekly leaderboard
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);

    const weekXp = await this.prisma.xPTransaction.aggregate({
      where: { userId, createdAt: { gte: weekStart } },
      _sum: { amount: true },
    });

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const monthXp = await this.prisma.xPTransaction.aggregate({
      where: { userId, createdAt: { gte: monthStart } },
      _sum: { amount: true },
    });

    for (const [period, score] of [
      ["WEEKLY", weekXp._sum.amount || 0],
      ["MONTHLY", monthXp._sum.amount || 0],
      ["ALL_TIME", totalXp],
    ] as const) {
      await this.prisma.leaderboardEntry.upsert({
        where: { userId_period: { userId, period } },
        update: { score },
        create: { userId, period, score, rank: 0 },
      });
    }

    // Recalculate ranks
    for (const period of ["WEEKLY", "MONTHLY", "ALL_TIME"]) {
      const entries = await this.prisma.leaderboardEntry.findMany({
        where: { period },
        orderBy: { score: "desc" },
      });

      await Promise.all(
        entries.map((entry, index) =>
          this.prisma.leaderboardEntry.update({
            where: { id: entry.id },
            data: { rank: index + 1 },
          }),
        ),
      );
    }
  }
}
