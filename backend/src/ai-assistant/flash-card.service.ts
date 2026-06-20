import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class FlashCardService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    userId: string;
    front: string;
    back: string;
    hint?: string;
    courseId?: string;
    lessonId?: string;
    difficulty?: any;
  }) {
    return this.prisma.flashCard.create({ data });
  }

  async findAll(userId: string, courseId?: string) {
    return this.prisma.flashCard.findMany({
      where: { userId, ...(courseId ? { courseId } : {}) },
      include: {
        reviews: { orderBy: { reviewedAt: "desc" }, take: 1 },
      },
      orderBy: { updatedAt: "desc" },
    });
  }

  async findDue(userId: string, limit = 20) {
    // Spaced repetition: cards not reviewed recently first
    return this.prisma.flashCard.findMany({
      where: { userId },
      include: {
        reviews: { orderBy: { reviewedAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "asc" },
      take: limit,
    });
  }

  async review(cardId: string, userId: string, rating: number) {
    const card = await this.prisma.flashCard.findFirst({
      where: { id: cardId, userId },
    });
    if (!card) throw new Error("FlashCard not found");

    return this.prisma.flashCardReview.create({
      data: { cardId, userId, rating },
    });
  }

  async delete(id: string, userId: string) {
    return this.prisma.flashCard.deleteMany({ where: { id, userId } });
  }
}
