import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateSectionDto, UpdateSectionDto } from "./dto/section.dto";

@Injectable()
export class SectionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateSectionDto) {
    const course = await this.prisma.course.findUnique({
      where: { id: dto.courseId },
    });

    if (!course) {
      throw new NotFoundException("Course not found");
    }

    const maxOrder = await this.prisma.section.aggregate({
      where: { courseId: dto.courseId },
      _max: { order: true },
    });

    return this.prisma.section.create({
      data: {
        title: dto.title,
        courseId: dto.courseId,
        order: dto.order || (maxOrder._max.order || 0) + 1,
      },
    });
  }

  async update(id: string, dto: UpdateSectionDto) {
    const section = await this.prisma.section.findUnique({ where: { id } });

    if (!section) {
      throw new NotFoundException("Section not found");
    }

    return this.prisma.section.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    const section = await this.prisma.section.findUnique({ where: { id } });

    if (!section) {
      throw new NotFoundException("Section not found");
    }

    await this.prisma.section.delete({ where: { id } });

    return { message: "Section deleted" };
  }
}
