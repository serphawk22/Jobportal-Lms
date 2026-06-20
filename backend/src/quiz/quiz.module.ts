import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { QuizController } from "./quiz.controller";
import { QuizService } from "./quiz.service";
import { GradingService } from "./grading.service";

@Module({
  imports: [PrismaModule],
  controllers: [QuizController],
  providers: [QuizService, GradingService],
  exports: [QuizService, GradingService],
})
export class QuizModule {}
