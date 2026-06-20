import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { VideoService } from "./video.service";

@ApiTags("Video")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("video")
export class VideoController {
  constructor(private readonly videoService: VideoService) {}

  // ─── Bookmarks ───
  @Get("bookmarks/:lessonId")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getBookmarks(@Param("lessonId") lessonId: string, @CurrentUser("id") userId: string) {
    return this.videoService.getBookmarks(userId, lessonId);
  }

  @Post("bookmarks")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  addBookmark(
    @Body() dto: { lessonId: string; timestamp: number; label?: string },
    @CurrentUser("id") userId: string,
  ) {
    return this.videoService.addBookmark(userId, dto.lessonId, dto.timestamp, dto.label);
  }

  @Delete("bookmarks/:id")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  deleteBookmark(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.videoService.deleteBookmark(id, userId);
  }

  // ─── Notes ───
  @Get("notes/:lessonId")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getNotes(@Param("lessonId") lessonId: string, @CurrentUser("id") userId: string) {
    return this.videoService.getNotes(userId, lessonId);
  }

  @Post("notes")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  addNote(
    @Body() dto: { lessonId: string; timestamp: number; content: string },
    @CurrentUser("id") userId: string,
  ) {
    return this.videoService.addNote(userId, dto.lessonId, dto.timestamp, dto.content);
  }

  @Put("notes/:id")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  updateNote(
    @Param("id") id: string,
    @Body("content") content: string,
    @CurrentUser("id") userId: string,
  ) {
    return this.videoService.updateNote(id, userId, content);
  }

  @Delete("notes/:id")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  deleteNote(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.videoService.deleteNote(id, userId);
  }

  // ─── Progress ───
  @Post("progress/:lessonId")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  updateProgress(
    @Param("lessonId") lessonId: string,
    @Body() dto: { watchedSeconds: number; lastPosition: number; completed?: boolean },
    @CurrentUser("id") userId: string,
  ) {
    return this.videoService.updateProgress(userId, lessonId, dto);
  }

  @Get("progress/:courseId")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getProgress(@Param("courseId") courseId: string, @CurrentUser("id") userId: string) {
    return this.videoService.getProgress(userId, courseId);
  }

  // ─── Watch History ───
  @Post("watch")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  recordWatch(
    @Body() dto: { courseId: string; lessonId: string; duration: number },
    @CurrentUser("id") userId: string,
  ) {
    return this.videoService.recordWatch(userId, dto.courseId, dto.lessonId, dto.duration);
  }

  @Get("history")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getHistory(@CurrentUser("id") userId: string) {
    return this.videoService.getWatchHistory(userId);
  }

  // ─── Chapters ───
  @Get("chapters/:courseId")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getChapters(@Param("courseId") courseId: string) {
    return this.videoService.getChapters(courseId);
  }

  // ─── Resume ───
  @Get("resume/:courseId")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getResume(@Param("courseId") courseId: string, @CurrentUser("id") userId: string) {
    return this.videoService.getResumePoint(userId, courseId);
  }
}
