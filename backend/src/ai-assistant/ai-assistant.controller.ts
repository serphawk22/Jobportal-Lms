import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Res,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { Response } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { AiAssistantService } from "./ai-assistant.service";
import { AIConversationService } from "./conversation.service";
import { StudyNoteService } from "./study-note.service";
import { FlashCardService } from "./flash-card.service";
import { CreateConversationDto } from "./dto/create-conversation.dto";
import { SendMessageDto } from "./dto/send-message.dto";

@ApiTags("AI Assistant")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("ai-assistant")
export class AiAssistantController {
  constructor(
    private readonly aiService: AiAssistantService,
    private readonly conversationService: AIConversationService,
    private readonly studyNoteService: StudyNoteService,
    private readonly flashCardService: FlashCardService,
  ) {}

  // ─── Conversations ───

  @Post("conversations")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  createConversation(
    @Body() dto: CreateConversationDto,
    @CurrentUser("id") userId: string,
  ) {
    return this.conversationService.create(userId, dto.courseId, dto.title);
  }

  @Get("conversations")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  listConversations(
    @Query("courseId") courseId: string,
    @CurrentUser("id") userId: string,
  ) {
    return this.conversationService.findAll(userId, courseId);
  }

  @Get("conversations/:id")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getConversation(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.conversationService.findOne(id, userId);
  }

  @Delete("conversations/:id")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  deleteConversation(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.conversationService.delete(id, userId);
  }

  // ─── Streaming Chat ───

  @Post("conversations/:id/messages")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  async sendMessage(
    @Param("id") conversationId: string,
    @Body() dto: SendMessageDto,
    @CurrentUser("id") userId: string,
    @Res() res: Response,
  ) {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    try {
      const stream = await this.aiService.streamResponse(
        conversationId,
        dto.message,
        userId,
      );
      const reader = stream.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(decoder.decode(value));
      }
      res.end();
    } catch (error: any) {
      res.write(JSON.stringify({ error: error.message }));
      res.end();
    }
  }

  // ─── Lesson Summarization ───

  @Post("summarize/:lessonId")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  summarizeLesson(@Param("lessonId") lessonId: string, @CurrentUser("id") userId: string) {
    return this.aiService.summarizeLesson(lessonId, userId);
  }

  // ─── Study Notes ───

  @Get("notes")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  listNotes(@Query("courseId") courseId: string, @CurrentUser("id") userId: string) {
    return this.studyNoteService.findAll(userId, courseId);
  }

  @Post("notes")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  createNote(@Body() dto: any, @CurrentUser("id") userId: string) {
    return this.studyNoteService.create({ ...dto, userId });
  }

  @Delete("notes/:id")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  deleteNote(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.studyNoteService.delete(id, userId);
  }

  // ─── Flashcards ───

  @Get("flashcards")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  listFlashcards(@Query("courseId") courseId: string, @CurrentUser("id") userId: string) {
    return this.flashCardService.findAll(userId, courseId);
  }

  @Get("flashcards/due")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  dueFlashcards(@CurrentUser("id") userId: string) {
    return this.flashCardService.findDue(userId);
  }

  @Post("flashcards")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  createFlashcard(@Body() dto: any, @CurrentUser("id") userId: string) {
    return this.flashCardService.create({ ...dto, userId });
  }

  @Post("flashcards/:id/review")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  reviewFlashcard(
    @Param("id") id: string,
    @Body("rating") rating: number,
    @CurrentUser("id") userId: string,
  ) {
    return this.flashCardService.review(id, userId, rating);
  }

  @Delete("flashcards/:id")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  deleteFlashcard(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.flashCardService.delete(id, userId);
  }

  // ─── Recommendations ───

  @Get("recommendations")
  @Roles("STUDENT")
  getRecommendations(@CurrentUser("id") userId: string) {
    return this.aiService.recommendCourses(userId);
  }
}
