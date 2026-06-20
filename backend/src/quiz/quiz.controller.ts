import { Controller, Get, Post, Param, Body, UseGuards } from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { QuizService } from "./quiz.service";

@ApiTags("Quiz")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("quiz")
export class QuizController {
  constructor(private readonly quizService: QuizService) {}

  @Get(":id")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getQuiz(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.quizService.getQuiz(id, userId);
  }

  @Post(":id/attempt")
  @Roles("STUDENT")
  startAttempt(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.quizService.startAttempt(id, userId);
  }

  @Post("attempt/:attemptId/submit")
  @Roles("STUDENT")
  submitAttempt(
    @Param("attemptId") attemptId: string,
    @Body("answers") answers: any[],
    @CurrentUser("id") userId: string,
  ) {
    return this.quizService.submitAttempt(attemptId, userId, answers);
  }

  @Get(":id/attempts")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getAttempts(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.quizService.getAttempts(id, userId);
  }

  @Get("attempt/:attemptId")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getAttempt(@Param("attemptId") attemptId: string, @CurrentUser("id") userId: string) {
    return this.quizService.getAttempt(attemptId, userId);
  }
}
