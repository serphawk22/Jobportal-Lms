import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { AnalyticsService } from "./analytics.service";
import { StudentAnalyticsService } from "./student-analytics.service";
import { InstructorAnalyticsService } from "./instructor-analytics.service";
import { AdminAnalyticsService } from "./admin-analytics.service";

@ApiTags("Analytics")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("analytics")
export class AnalyticsController {
  constructor(
    private readonly analyticsService: AnalyticsService,
    private readonly studentAnalytics: StudentAnalyticsService,
    private readonly instructorAnalytics: InstructorAnalyticsService,
    private readonly adminAnalytics: AdminAnalyticsService,
  ) {}

  // ─── Student ───
  @Get("student/dashboard")
  @Roles("STUDENT")
  studentDashboard(@CurrentUser("id") userId: string) {
    return this.studentAnalytics.getDashboard(userId);
  }

  @Get("student/learning-time")
  @Roles("STUDENT")
  studentLearningTime(
    @Query("days") days: string,
    @CurrentUser("id") userId: string,
  ) {
    return this.studentAnalytics.getLearningTime(userId, +days || 30);
  }

  // ─── Instructor ───
  @Get("instructor/dashboard")
  @Roles("INSTRUCTOR", "ADMIN")
  instructorDashboard(@CurrentUser("id") userId: string) {
    return this.instructorAnalytics.getDashboard(userId);
  }

  @Get("instructor/revenue")
  @Roles("INSTRUCTOR", "ADMIN")
  instructorRevenue(@Query("days") days: string, @CurrentUser("id") userId: string) {
    return this.instructorAnalytics.getRevenueChart(userId, +days || 30);
  }

  // ─── Admin ───
  @Get("admin/dashboard")
  @Roles("ADMIN")
  adminDashboard() {
    return this.adminAnalytics.getDashboard();
  }

  @Get("admin/revenue")
  @Roles("ADMIN")
  adminRevenue(
    @Query("startDate") startDate: string,
    @Query("endDate") endDate: string,
  ) {
    return this.adminAnalytics.getRevenueReport(
      new Date(startDate || Date.now() - 30 * 24 * 60 * 60 * 1000),
      new Date(endDate || Date.now()),
    );
  }

  // ─── Platform (Admin) ───
  @Get("platform")
  @Roles("ADMIN")
  platformStats() {
    return this.analyticsService.getPlatformStats();
  }

  @Get("platform/revenue-chart")
  @Roles("ADMIN")
  revenueChart(@Query("days") days: string) {
    return this.analyticsService.getRevenueChart(+days || 30);
  }

  @Get("platform/user-growth")
  @Roles("ADMIN")
  userGrowth(@Query("days") days: string) {
    return this.analyticsService.getUserGrowth(+days || 30);
  }
}
