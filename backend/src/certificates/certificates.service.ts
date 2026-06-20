import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class CertificatesService {
  constructor(private readonly prisma: PrismaService) {}

  async checkCertificate(userId: string, courseId: string) {
    const certificate = await this.prisma.certificate.findUnique({
      where: { userId_courseId: { userId, courseId } },
      include: {
        course: { select: { title: true } },
      },
    });

    return { hasCertificate: !!certificate, certificate };
  }

  async generate(userId: string, courseId: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });

    if (!enrollment) {
      throw new NotFoundException("Not enrolled in this course");
    }

    const courseLessons = await this.prisma.lesson.count({
      where: { section: { courseId } },
    });

    const completedLessons = await this.prisma.progress.count({
      where: {
        userId,
        lesson: { section: { courseId } },
        completed: true,
      },
    });

    if (completedLessons < courseLessons) {
      throw new ForbiddenException("Complete all lessons first");
    }

    const existing = await this.prisma.certificate.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });

    if (existing) {
      throw new ConflictException("Certificate already exists");
    }

    return this.prisma.certificate.create({
      data: { userId, courseId },
      include: {
        course: { select: { title: true } },
        user: { select: { name: true } },
      },
    });
  }
}
