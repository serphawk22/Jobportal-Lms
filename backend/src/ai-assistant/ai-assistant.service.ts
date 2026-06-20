import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { ConfigService } from "@nestjs/config";
import { CreateConversationDto } from "./dto/create-conversation.dto";
import { SendMessageDto } from "./dto/send-message.dto";
import { GenerateNotesDto } from "./dto/generate-notes.dto";
import { GenerateFlashcardsDto } from "./dto/generate-flashcards.dto";

@Injectable()
export class AiAssistantService {
  private readonly logger = new Logger(AiAssistantService.name);
  private readonly aiEndpoint: string;
  private readonly aiApiKey: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    this.aiEndpoint = this.config.get("AI_ENDPOINT", "https://api.openai.com/v1");
    this.aiApiKey = this.config.get("AI_API_KEY", "");
  }

  async streamResponse(
    conversationId: string,
    message: string,
    userId: string,
  ): Promise<ReadableStream> {
    const conversation = await this.prisma.aIConversation.findUnique({
      where: { id: conversationId },
      include: {
        messages: { orderBy: { createdAt: "asc" }, take: 20 },
        course: {
          include: {
            sections: {
              include: { lessons: { select: { id: true, title: true, content: true } } },
            },
          },
        },
      },
    });

    if (!conversation || conversation.userId !== userId) {
      throw new Error("Conversation not found");
    }

    // Build context from course content
    const courseContext = this.buildCourseContext(conversation.course);
    const conversationHistory = conversation.messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    // Save user message
    await this.prisma.aIMessage.create({
      data: { conversationId, role: "user", content: message },
    });

    return this.callAIStream(courseContext, conversationHistory, message);
  }

  async summarizeLesson(lessonId: string, userId: string): Promise<string> {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        section: { include: { course: true } },
      },
    });

    if (!lesson) throw new Error("Lesson not found");

    const content = lesson.content || lesson.title;
    const summary = await this.callAISync(
      `Summarize this lesson in 3-5 bullet points:\n\n${content}`,
    );

    // Auto-save as study note
    await this.prisma.studyNote.create({
      data: {
        userId,
        title: `Summary: ${lesson.title}`,
        content: summary,
        lessonId,
        courseId: lesson.section.courseId,
        aiGenerated: true,
      },
    });

    return summary;
  }

  async recommendCourses(userId: string): Promise<any[]> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        enrollments: {
          include: {
            course: {
              include: { category: true },
            },
          },
        },
        progress: {
          where: { completed: true },
          include: { lesson: { include: { section: { include: { course: true } } } } },
        },
      },
    });

    if (!user) throw new Error("User not found");

    const enrolledCourseIds = new Set(user.enrollments.map((e) => e.courseId));
    const completedCategoryIds = new Set(
      user.enrollments
        .filter((e) => e.completedAt)
        .map((e) => e.course.categoryId),
    );

    return this.prisma.course.findMany({
      where: {
        status: "PUBLISHED",
        id: { notIn: Array.from(enrolledCourseIds) },
        OR: [
          { categoryId: { in: Array.from(completedCategoryIds) } },
          { level: "BEGINNER" as any },
        ],
      },
      take: 10,
      include: {
        category: true,
        instructor: { select: { id: true, name: true, avatar: true } },
        _count: { select: { enrollments: true, reviews: true } },
      },
      orderBy: [{ enrollments: { _count: "desc" } }, { reviews: { _count: "desc" } }],
    });
  }

  // ─── Private Helpers ───

  private buildCourseContext(course: any): string {
    let context = `Course: ${course.title}\nDescription: ${course.description}\n\n`;
    for (const section of course.sections || []) {
      context += `Section: ${section.title}\n`;
      for (const lesson of section.lessons || []) {
        context += `- ${lesson.title}\n`;
      }
    }
    return context;
  }

  private async callAIStream(
    context: string,
    history: { role: string; content: string }[],
    message: string,
  ): Promise<ReadableStream> {
    const messages = [
      {
        role: "system",
        content: `You are an AI learning assistant for an online course platform. 
Use the following course content to answer questions accurately. 
If the answer isn't in the course content, say so and offer general guidance.

Course Context:
${context}`,
      },
      ...history,
      { role: "user", content: message },
    ];

    const response = await fetch(`${this.aiEndpoint}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.aiApiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4",
        messages,
        stream: true,
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      this.logger.error(`AI API error: ${response.status} ${response.statusText}`);
      throw new Error("AI service unavailable");
    }

    return response.body as ReadableStream;
  }

  private async callAISync(prompt: string): Promise<string> {
    const response = await fetch(`${this.aiEndpoint}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.aiApiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.5,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      this.logger.error(`AI API error: ${response.status}`);
      throw new Error("AI service unavailable");
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "";
  }
}
