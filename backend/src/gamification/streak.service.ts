import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class StreakService {
  constructor(private readonly prisma: PrismaService) {}

  async track(userId: string): Promise<{ current: number; longest: number }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let streak = await this.prisma.streak.findUnique({ where: { userId } });
    if (!streak) {
      streak = await this.prisma.streak.create({
        data: { userId, currentCount: 1, longestCount: 1, lastActivityAt: today },
      });
      return { current: streak.currentCount, longest: streak.longestCount };
    }

    const lastActive = new Date(streak.lastActivityAt);
    lastActive.setHours(0, 0, 0, 0);

    const diffDays = Math.floor((today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      // Already tracked today
      return { current: streak.currentCount, longest: streak.longestCount };
    }

    if (diffDays === 1) {
      // Consecutive day
      const newCount = streak.currentCount + 1;
      await this.prisma.streak.update({
        where: { userId },
        data: {
          currentCount: newCount,
          longestCount: Math.max(newCount, streak.longestCount),
          lastActivityAt: today,
        },
      });
      return { current: newCount, longest: Math.max(newCount, streak.longestCount) };
    }

    // Streak broken
    await this.prisma.streak.update({
      where: { userId },
      data: { currentCount: 1, lastActivityAt: today },
    });
    return { current: 1, longest: streak.longestCount };
  }

  async get(userId: string) {
    return this.prisma.streak.findUnique({ where: { userId } });
  }

  async getTopStreaks(limit = 10) {
    return this.prisma.streak.findMany({
      orderBy: { currentCount: "desc" },
      take: limit,
      include: { user: { select: { id: true, name: true, avatar: true } } },
    });
  }
}
