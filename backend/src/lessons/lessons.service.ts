import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateLessonDto, UpdateLessonDto } from "./dto/lesson.dto";

@Injectable()
export class LessonsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateLessonDto) {
    const section = await this.prisma.section.findUnique({
      where: { id: dto.sectionId },
    });

    if (!section) {
      throw new NotFoundException("Section not found");
    }

    const maxOrder = await this.prisma.lesson.aggregate({
      where: { sectionId: dto.sectionId },
      _max: { order: true },
    });

    return this.prisma.lesson.create({
      data: {
        title: dto.title,
        sectionId: dto.sectionId,
        videoUrl: dto.videoUrl,
        duration: dto.duration,
        isFree: dto.isFree || false,
        order: dto.order || (maxOrder._max.order || 0) + 1,
      },
    });
  }

  async update(id: string, dto: UpdateLessonDto) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id } });

    if (!lesson) {
      throw new NotFoundException("Lesson not found");
    }

    return this.prisma.lesson.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id } });

    if (!lesson) {
      throw new NotFoundException("Lesson not found");
    }

    await this.prisma.lesson.delete({ where: { id } });

    return { message: "Lesson deleted" };
  }
}
