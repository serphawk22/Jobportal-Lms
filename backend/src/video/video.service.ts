import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class VideoService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Bookmark ───
  async addBookmark(userId: string, lessonId: string, timestamp: number, label?: string) {
    return this.prisma.videoBookmark.create({
      data: { userId, lessonId, timestamp, label },
    });
  }

  async getBookmarks(userId: string, lessonId: string) {
    return this.prisma.videoBookmark.findMany({
      where: { userId, lessonId },
      orderBy: { timestamp: "asc" },
    });
  }

  async deleteBookmark(id: string, userId: string) {
    return this.prisma.videoBookmark.deleteMany({
      where: { id, userId },
    });
  }

  // ─── Video Note ───
  async addNote(userId: string, lessonId: string, timestamp: number, content: string) {
    return this.prisma.videoNote.create({
      data: { userId, lessonId, timestamp, content },
    });
  }

  async getNotes(userId: string, lessonId: string) {
    return this.prisma.videoNote.findMany({
      where: { userId, lessonId },
      orderBy: { timestamp: "asc" },
    });
  }

  async updateNote(id: string, userId: string, content: string) {
    return this.prisma.videoNote.updateMany({
      where: { id, userId },
      data: { content },
    });
  }

  async deleteNote(id: string, userId: string) {
    return this.prisma.videoNote.deleteMany({
      where: { id, userId },
    });
  }

  // ─── Progress Tracking ───
  async updateProgress(
    userId: string,
    lessonId: string,
    data: { watchedSeconds: number; lastPosition: number; completed?: boolean },
  ) {
    return this.prisma.progress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      update: {
        watchedSeconds: data.watchedSeconds,
        lastPosition: data.lastPosition,
        ...(data.completed !== undefined ? {
          completed: data.completed,
          completedAt: data.completed ? new Date() : null,
        } : {}),
      },
      create: {
        userId,
        lessonId,
        watchedSeconds: data.watchedSeconds,
        lastPosition: data.lastPosition,
        completed: data.completed || false,
        completedAt: data.completed ? new Date() : null,
      },
    });
  }

  async getProgress(userId: string, courseId: string) {
    const lessons = await this.prisma.lesson.findMany({
      where: { section: { courseId } },
      select: { id: true },
    });

    return this.prisma.progress.findMany({
      where: {
        userId,
        lessonId: { in: lessons.map((l) => l.id) },
      },
    });
  }

  // ─── Watch History ───
  async recordWatch(userId: string, courseId: string, lessonId: string, duration: number) {
    return this.prisma.watchHistory.create({
      data: { userId, courseId, lessonId, duration },
    });
  }

  async getWatchHistory(userId: string, limit = 20) {
    return this.prisma.watchHistory.findMany({
      where: { userId },
      orderBy: { watchedAt: "desc" },
      take: limit,
      include: {
        lesson: { select: { id: true, title: true, duration: true } },
      },
    });
  }

  // ─── Chapters ───
  async getChapters(courseId: string) {
    return this.prisma.videoChapter.findMany({
      where: { courseId },
      orderBy: { order: "asc" },
    });
  }

  // ─── Resume Playback ───
  async getResumePoint(userId: string, courseId: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });
    if (!enrollment) return null;

    const progress = await this.prisma.progress.findFirst({
      where: { userId, lastPosition: { not: null } },
      orderBy: { updatedAt: "desc" },
      include: {
        lesson: {
          select: { id: true, title: true, duration: true },
          include: {
            section: { select: { id: true, title: true } },
          },
        },
      },
    });

    return progress;
  }
}
