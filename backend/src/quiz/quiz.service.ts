import { Injectable, ForbiddenException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { GradingService } from "./grading.service";

@Injectable()
export class QuizService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gradingService: GradingService,
  ) {}

  async getQuiz(quizId: string, userId: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        questions: { orderBy: { order: "asc" }, select: { id: true, type: true, question: true, options: true, points: true, order: true, difficulty: true } },
      },
    });
    if (!quiz) throw new Error("Quiz not found");

    // Check enrollment for course quizzes
    if (quiz.type === "EXAM" || quiz.type === "ASSIGNMENT") {
      const enrollment = await this.prisma.enrollment.findUnique({
        where: { userId_courseId: { userId, courseId: quiz.courseId } },
      });
      if (!enrollment) throw new ForbiddenException("Not enrolled in this course");
    }

    return quiz;
  }

  async startAttempt(quizId: string, userId: string) {
    const quiz = await this.prisma.quiz.findUnique({ where: { id: quizId } });
    if (!quiz || quiz.status !== "PUBLISHED") throw new Error("Quiz not available");

    // Check attempt limit
    const attempts = await this.prisma.quizAttempt.count({
      where: { quizId, userId },
    });
    if (attempts >= quiz.maxAttempts) {
      throw new ForbiddenException("Maximum attempts reached");
    }

    return this.prisma.quizAttempt.create({
      data: { quizId, userId, status: "IN_PROGRESS", startedAt: new Date() },
    });
  }

  async submitAttempt(attemptId: string, userId: string, answers: any[]) {
    const attempt = await this.prisma.quizAttempt.findFirst({
      where: { id: attemptId, userId },
      include: { quiz: { include: { questions: true } } },
    });
    if (!attempt) throw new Error("Attempt not found");
    if (attempt.status !== "IN_PROGRESS") throw new Error("Attempt already submitted");

    // Auto-grade
    const { score, gradedAnswers } = this.gradingService.grade(
      attempt.quiz.questions,
      answers,
    );

    const isPassed = score >= attempt.quiz.passingScore;
    const timeSpent = Math.floor(
      (Date.now() - new Date(attempt.startedAt).getTime()) / 1000,
    );

    return this.prisma.quizAttempt.update({
      where: { id: attemptId },
      data: {
        status: "GRADED",
        score,
        answers: gradedAnswers,
        submittedAt: new Date(),
        gradedAt: new Date(),
        gradedBy: "AUTO",
        timeSpent,
        isPassed,
      },
    });
  }

  async getAttempts(quizId: string, userId: string) {
    return this.prisma.quizAttempt.findMany({
      where: { quizId, userId },
      orderBy: { startedAt: "desc" },
    });
  }

  async getAttempt(attemptId: string, userId: string) {
    const attempt = await this.prisma.quizAttempt.findFirst({
      where: { id: attemptId, userId },
      include: {
        quiz: {
          include: {
            questions: {
              orderBy: { order: "asc" },
              select: {
                id: true,
                type: true,
                question: true,
                options: true,
                correctAnswer: attempt.status === "GRADED",
                explanation: true,
                points: true,
                order: true,
              },
            },
          },
        },
      },
    });
    if (!attempt) throw new Error("Attempt not found");
    return attempt;
  }
}
