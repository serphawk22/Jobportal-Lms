import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { GamificationController } from "./gamification.controller";
import { GamificationService } from "./gamification.service";
import { XpService } from "./xp.service";
import { BadgeService } from "./badge.service";
import { StreakService } from "./streak.service";
import { LeaderboardService } from "./leaderboard.service";

@Module({
  imports: [PrismaModule],
  controllers: [GamificationController],
  providers: [
    GamificationService,
    XpService,
    BadgeService,
    StreakService,
    LeaderboardService,
  ],
  exports: [XpService, BadgeService, StreakService],
})
export class GamificationModule {}
