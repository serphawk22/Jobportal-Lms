import { Controller, Post, Get, UseGuards, Req, Param, Body } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { ProgressService } from "./progress.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Request } from "express";

@ApiTags("Progress")
@Controller("progress")
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Mark lesson as completed" })
  markComplete(
    @Req() req: Request,
    @Body("lessonId") lessonId: string,
    @Body("completed") completed: boolean
  ) {
    return this.progressService.markLesson(
      (req.user as any).id,
      lessonId,
      completed
    );
  }

  @Get(":courseId")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get progress for a course" })
  getProgress(@Req() req: Request, @Param("courseId") courseId: string) {
    return this.progressService.getCourseProgress(
      (req.user as any).id,
      courseId
    );
  }
}
