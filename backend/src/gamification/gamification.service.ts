import { Injectable } from "@nestjs/common";
import { XpService } from "./xp.service";
import { BadgeService } from "./badge.service";
import { StreakService } from "./streak.service";

@Injectable()
export class GamificationService {
  constructor(
    private readonly xpService: XpService,
    private readonly badgeService: BadgeService,
    private readonly streakService: StreakService,
  ) {}

  async handleLessonComplete(userId: string) {
    await this.xpService.award(userId, "LESSON_COMPLETED");
    await this.streakService.track(userId);
    await this.badgeService.checkAndAward(userId);
  }

  async handleCourseComplete(userId: string) {
    await this.xpService.award(userId, "COURSE_COMPLETED");
    await this.badgeService.checkAndAward(userId);
  }

  async handleQuizPass(userId: string) {
    await this.xpService.award(userId, "QUIZ_PASSED");
    await this.badgeService.checkAndAward(userId);
  }

  async handleReviewWritten(userId: string) {
    await this.xpService.award(userId, "REVIEW_WRITTEN");
  }

  async handleDailyLogin(userId: string) {
    await this.xpService.award(userId, "DAILY_LOGIN");
    await this.streakService.track(userId);
  }
}
