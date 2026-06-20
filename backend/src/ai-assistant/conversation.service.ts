import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AIConversationService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, courseId: string, title?: string) {
    return this.prisma.aIConversation.create({
      data: { userId, courseId, title: title || "New Conversation" },
    });
  }

  async findAll(userId: string, courseId?: string) {
    return this.prisma.aIConversation.findMany({
      where: { userId, ...(courseId ? { courseId } : {}) },
      include: {
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
        _count: { select: { messages: true } },
      },
      orderBy: { updatedAt: "desc" },
    });
  }

  async findOne(id: string, userId: string) {
    return this.prisma.aIConversation.findFirst({
      where: { id, userId },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
  }

  async delete(id: string, userId: string) {
    return this.prisma.aIConversation.deleteMany({
      where: { id, userId },
    });
  }
}
