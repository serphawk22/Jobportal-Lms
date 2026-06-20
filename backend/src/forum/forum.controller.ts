import {
  Controller,
  Get,
  Post,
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
import { ForumService } from "./forum.service";

@ApiTags("Forum")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("forum")
export class ForumController {
  constructor(private readonly forumService: ForumService) {}

  @Get("posts")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getPosts(@Query("courseId") courseId: string, @Query("page") page = 1) {
    return this.forumService.getPosts(courseId, +page);
  }

  @Get("posts/:id")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  getPost(@Param("id") id: string) {
    return this.forumService.getPost(id);
  }

  @Post("posts")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  createPost(
    @Body() dto: { title: string; content: string; courseId: string },
    @CurrentUser("id") userId: string,
  ) {
    return this.forumService.createPost({ ...dto, userId });
  }

  @Delete("posts/:id")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  deletePost(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.forumService.deletePost(id, userId);
  }

  @Post("posts/:postId/replies")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  createReply(
    @Param("postId") postId: string,
    @Body() dto: { content: string; parentId?: string },
    @CurrentUser("id") userId: string,
  ) {
    return this.forumService.createReply({ ...dto, postId, userId });
  }

  @Post("vote")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  vote(
    @Body() dto: { postId?: string; replyId?: string; value: number },
    @CurrentUser("id") userId: string,
  ) {
    return this.forumService.vote(userId, dto.postId, dto.replyId, dto.value);
  }

  @Post("posts/:postId/solution/:replyId")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  markSolution(
    @Param("postId") postId: string,
    @Param("replyId") replyId: string,
    @CurrentUser("id") userId: string,
  ) {
    return this.forumService.markSolution(postId, replyId, userId);
  }
}
