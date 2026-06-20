import { Controller, Post, Get, UseGuards, Req, Param } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { EnrollmentsService } from "./enrollments.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Request } from "express";

@ApiTags("Enrollments")
@Controller("enrollments")
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Enroll in a free course" })
  enroll(@Req() req: Request, @Param("courseId") courseId: string) {
    return this.enrollmentsService.enroll((req.user as any).id, courseId);
  }

  @Get("my")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get my enrollments" })
  getMyEnrollments(@Req() req: Request) {
    return this.enrollmentsService.getUserEnrollments((req.user as any).id);
  }

  @Get("check/:courseId")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Check if enrolled in a course" })
  check(@Req() req: Request, @Param("courseId") courseId: string) {
    return this.enrollmentsService.isEnrolled((req.user as any).id, courseId);
  }
}
