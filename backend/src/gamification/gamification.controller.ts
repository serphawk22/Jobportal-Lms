import { Controller, Get, Post, Param, Query, UseGuards } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { GamificationService } from "./gamification.service";
import { XpService } from "./xp.service";
import { BadgeService } from "./badge.service";
import { StreakService } from "./streak.service";
import { LeaderboardService } from "./leaderboard.service";

@ApiTags("Gamification")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("gamification")
export class GamificationController {
  constructor(
    private readonly gamificationService: GamificationService,
    private readonly xpService: XpService,
    private readonly badgeService: BadgeService,
    private readonly streakService: StreakService,
    private readonly leaderboardService: LeaderboardService,
  ) {}

  @Get("xp")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getXp(@CurrentUser("id") userId: string) {
    return this.xpService.getBalance(userId);
  }

  @Get("xp/history")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getXpHistory(@CurrentUser("id") userId: string) {
    return this.xpService.getHistory(userId);
  }

  @Get("badges")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getBadges(@CurrentUser("id") userId: string) {
    return this.badgeService.getUserBadges(userId);
  }

  @Post("badges/check")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  checkBadges(@CurrentUser("id") userId: string) {
    return this.badgeService.checkAndAward(userId);
  }

  @Get("streak")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getStreak(@CurrentUser("id") userId: string) {
    return this.streakService.get(userId);
  }

  @Post("streak/track")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  trackStreak(@CurrentUser("id") userId: string) {
    return this.streakService.track(userId);
  }

  @Get("leaderboard")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getLeaderboard(
    @Query("period") period: "WEEKLY" | "MONTHLY" | "ALL_TIME" = "WEEKLY",
  ) {
    return this.leaderboardService.getLeaderboard(period);
  }

  @Get("leaderboard/rank")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getUserRank(
    @Query("period") period: "WEEKLY" | "MONTHLY" | "ALL_TIME" = "WEEKLY",
    @CurrentUser("id") userId: string,
  ) {
    return this.leaderboardService.getUserRank(userId, period);
  }
}
