import { Injectable, ForbiddenException, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async upsert(userId: string, courseId: string, rating: number, comment?: string) {
    if (rating < 1 || rating > 5) {
      throw new ForbiddenException("Rating must be between 1 and 5");
    }

    const enrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });

    if (!enrollment) {
      throw new ForbiddenException("Must be enrolled to review");
    }

    return this.prisma.review.upsert({
      where: { userId_courseId: { userId, courseId } },
      update: { rating, comment },
      create: { userId, courseId, rating, comment },
    });
  }

  async getCourseReviews(courseId: string) {
    const reviews = await this.prisma.review.findMany({
      where: { courseId },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const avg =
      reviews.length > 0
        ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
        : 0;

    return { reviews, average: avg, count: reviews.length };
  }
}
