import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { APP_GUARD } from "@nestjs/core";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { UsersModule } from "./users/users.module";
import { CoursesModule } from "./courses/courses.module";
import { SectionsModule } from "./sections/sections.module";
import { LessonsModule } from "./lessons/lessons.module";
import { EnrollmentsModule } from "./enrollments/enrollments.module";
import { ProgressModule } from "./progress/progress.module";
import { ReviewsModule } from "./reviews/reviews.module";
import { OrdersModule } from "./orders/orders.module";
import { CategoriesModule } from "./categories/categories.module";
import { UploadModule } from "./upload/upload.module";
import { CertificatesModule } from "./certificates/certificates.module";
import { AdminModule } from "./admin/admin.module";
import { AiAssistantModule } from "./ai-assistant/ai-assistant.module";
import { VideoModule } from "./video/video.module";
import { GamificationModule } from "./gamification/gamification.module";
import { QuizModule } from "./quiz/quiz.module";
import { ForumModule } from "./forum/forum.module";
import { NotificationsModule } from "./notifications/notifications.module";
import { CommerceModule } from "./commerce/commerce.module";
import { AnalyticsModule } from "./analytics/analytics.module";
import { OrganizationModule } from "./organization/organization.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    PrismaModule,
    AuthModule,
    UsersModule,
    CoursesModule,
    SectionsModule,
    LessonsModule,
    EnrollmentsModule,
    ProgressModule,
    ReviewsModule,
    OrdersModule,
    CategoriesModule,
    UploadModule,
    CertificatesModule,
    AdminModule,
    AiAssistantModule,
    VideoModule,
    GamificationModule,
    QuizModule,
    ForumModule,
    NotificationsModule,
    CommerceModule,
    AnalyticsModule,
    OrganizationModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
