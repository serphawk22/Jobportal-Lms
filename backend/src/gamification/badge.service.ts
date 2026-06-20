import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class BadgeService {
  private readonly logger = new Logger(BadgeService.name);

  constructor(private readonly prisma: PrismaService) {}

  async checkAndAward(userId: string): Promise<string[]> {
    const awarded: string[] = [];
    const badges = await this.prisma.badge.findMany({ where: { isActive: true } });

    for (const badge of badges) {
      const alreadyHas = await this.prisma.userBadge.findUnique({
        where: { userId_badgeId: { userId, badgeId: badge.id } },
      });
      if (alreadyHas) continue;

      const earned = await this.evaluateCriteria(userId, badge.criteria as any);
      if (earned) {
        await this.prisma.userBadge.create({ data: { userId, badgeId: badge.id } });

        // Award XP for badge
        if (badge.xpReward > 0) {
          await this.prisma.xPTransaction.create({
            data: {
              userId,
              amount: badge.xpReward,
              reason: "BADGE_EARNED",
              metadata: { badgeId: badge.id, badgeName: badge.name },
            },
          });
        }

        awarded.push(badge.name);
        this.logger.log(`Badge awarded: ${badge.name} to user ${userId}`);
      }
    }

    return awarded;
  }

  async getUserBadges(userId: string) {
    return this.prisma.userBadge.findMany({
      where: { userId },
      include: { badge: true },
      orderBy: { earnedAt: "desc" },
    });
  }

  private async evaluateCriteria(userId: string, criteria: { type: string; count: number }): Promise<boolean> {
    switch (criteria.type) {
      case "LESSONS_COMPLETED": {
        const count = await this.prisma.progress.count({
          where: { userId, completed: true },
        });
        return count >= criteria.count;
      }
      case "COURSES_COMPLETED": {
        const count = await this.prisma.enrollment.count({
          where: { userId, completedAt: { not: null } },
        });
        return count >= criteria.count;
      }
      case "STREAK_DAYS": {
        const streak = await this.prisma.streak.findUnique({ where: { userId } });
        return (streak?.currentCount || 0) >= criteria.count;
      }
      case "TOTAL_XP": {
        const result = await this.prisma.xPTransaction.aggregate({
          where: { userId },
          _sum: { amount: true },
        });
        return (result._sum.amount || 0) >= criteria.count;
      }
      case "REVIEWS_WRITTEN": {
        const count = await this.prisma.review.count({ where: { userId } });
        return count >= criteria.count;
      }
      default:
        return false;
    }
  }
}
