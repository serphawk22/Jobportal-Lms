import {
  Controller,
  Post,
  Get,
  UseGuards,
  Req,
  Param,
  Body,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { ReviewsService } from "./reviews.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Request } from "express";

@ApiTags("Reviews")
@Controller("reviews")
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create or update a review" })
  create(
    @Req() req: Request,
    @Body("courseId") courseId: string,
    @Body("rating") rating: number,
    @Body("comment") comment?: string
  ) {
    return this.reviewsService.upsert(
      (req.user as any).id,
      courseId,
      rating,
      comment
    );
  }

  @Get(":courseId")
  @ApiOperation({ summary: "Get reviews for a course" })
  getCourseReviews(@Param("courseId") courseId: string) {
    return this.reviewsService.getCourseReviews(courseId);
  }
}
