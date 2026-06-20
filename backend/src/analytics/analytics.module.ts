import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { AnalyticsController } from "./analytics.controller";
import { AnalyticsService } from "./analytics.service";
import { StudentAnalyticsService } from "./student-analytics.service";
import { InstructorAnalyticsService } from "./instructor-analytics.service";
import { AdminAnalyticsService } from "./admin-analytics.service";

@Module({
  imports: [PrismaModule],
  controllers: [AnalyticsController],
  providers: [
    AnalyticsService,
    StudentAnalyticsService,
    InstructorAnalyticsService,
    AdminAnalyticsService,
  ],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
