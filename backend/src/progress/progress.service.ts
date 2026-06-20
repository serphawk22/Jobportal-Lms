import { Injectable, ForbiddenException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ProgressService {
  constructor(private readonly prisma: PrismaService) {}

  async markLesson(userId: string, lessonId: string, completed: boolean) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { section: { select: { courseId: true } } },
    });

    if (!lesson) {
      throw new ForbiddenException("Lesson not found");
    }

    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId: lesson.section.courseId },
      },
    });

    if (!enrollment) {
      throw new ForbiddenException("Not enrolled in this course");
    }

    return this.prisma.progress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      update: { completed },
      create: { userId, lessonId, completed },
    });
  }

  async getCourseProgress(userId: string, courseId: string) {
    const lessons = await this.prisma.lesson.findMany({
      where: { section: { courseId } },
      include: {
        progress: { where: { userId, completed: true }, select: { id: true } },
      },
    });

    const totalLessons = lessons.length;
    const completedLessons = lessons.filter(
      (l) => l.progress.length > 0
    ).length;
    const percent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    return { totalLessons, completedLessons, percent };
  }
}
