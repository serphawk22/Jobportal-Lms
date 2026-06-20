import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { NotificationsService } from "./notifications.service";

@ApiTags("Notifications")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("notifications")
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  list(
    @Query("unreadOnly") unreadOnly: string,
    @CurrentUser("id") userId: string,
  ) {
    return this.notificationsService.findAll(userId, unreadOnly === "true");
  }

  @Get("unread-count")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  unreadCount(@CurrentUser("id") userId: string) {
    return this.notificationsService.getUnreadCount(userId);
  }

  @Put(":id/read")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  markRead(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.notificationsService.markAsRead(id, userId);
  }

  @Put("read-all")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  markAllRead(@CurrentUser("id") userId: string) {
    return this.notificationsService.markAllAsRead(userId);
  }

  @Delete(":id")
  @Roles("STUDENT", "INSTRUCTOR", "ADMIN")
  delete(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.notificationsService.delete(id, userId);
  }
}
