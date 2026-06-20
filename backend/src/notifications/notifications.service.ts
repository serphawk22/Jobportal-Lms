import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { NotificationsGateway } from "./notifications.gateway";

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: NotificationsGateway,
  ) {}

  async create(data: {
    userId: string;
    type: string;
    title: string;
    message: string;
    link?: string;
    metadata?: any;
  }) {
    const notification = await this.prisma.notification.create({
      data: {
        userId: data.userId,
        type: data.type as any,
        title: data.title,
        message: data.message,
        link: data.link,
        metadata: data.metadata || {},
      },
    });

    // Send via WebSocket
    this.gateway.sendToUser(data.userId, "notification", notification);

    return notification;
  }

  async findAll(userId: string, unreadOnly = false) {
    return this.prisma.notification.findMany({
      where: {
        userId,
        ...(unreadOnly ? { isRead: false } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.prisma.notification.count({
      where: { userId, isRead: false },
    });
  }

  async markAsRead(id: string, userId: string) {
    return this.prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async delete(id: string, userId: string) {
    return this.prisma.notification.deleteMany({
      where: { id, userId },
    });
  }

  // ─── Convenience Methods ───

  async notifyLessonAdded(courseId: string, lessonTitle: string) {
    const enrollments = await this.prisma.enrollment.findMany({
      where: { courseId },
      include: { user: true },
    });

    for (const enrollment of enrollments) {
      await this.create({
        userId: enrollment.userId,
        type: "NEW_LESSON",
        title: "New Lesson Added",
        message: `"${lessonTitle}" has been added to your course`,
        link: `/learn/${courseId}`,
      });
    }
  }

  async notifyQuizGraded(attemptId: string, userId: string, score: number) {
    await this.create({
      userId,
      type: "QUIZ_GRADED",
      title: "Quiz Graded",
      message: `Your quiz has been graded. Score: ${score}%`,
      link: `/quiz/result/${attemptId}`,
    });
  }

  async notifyCertificateEarned(userId: string, courseId: string, certId: string) {
    await this.create({
      userId,
      type: "CERTIFICATE_EARNED",
      title: "Certificate Earned!",
      message: "Congratulations! You've earned a new certificate.",
      link: `/certificates/${certId}`,
      metadata: { courseId },
    });
  }
}
