import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class StudyNoteService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    userId: string;
    title: string;
    content: string;
    courseId?: string;
    lessonId?: string;
    tags?: string[];
  }) {
    return this.prisma.studyNote.create({ data });
  }

  async findAll(userId: string, courseId?: string) {
    return this.prisma.studyNote.findMany({
      where: { userId, ...(courseId ? { courseId } : {}) },
      orderBy: { updatedAt: "desc" },
    });
  }

  async findOne(id: string, userId: string) {
    return this.prisma.studyNote.findFirst({ where: { id, userId } });
  }

  async update(
    id: string,
    userId: string,
    data: { title?: string; content?: string; tags?: string[] },
  ) {
    return this.prisma.studyNote.updateMany({
      where: { id, userId },
      data,
    });
  }

  async delete(id: string, userId: string) {
    return this.prisma.studyNote.deleteMany({ where: { id, userId } });
  }
}
