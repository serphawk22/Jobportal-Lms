import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { OrganizationService } from "./organization.service";
import { TeamService } from "./team.service";

@ApiTags("Organization")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("organization")
export class OrganizationController {
  constructor(
    private readonly organizationService: OrganizationService,
    private readonly teamService: TeamService,
  ) {}

  @Post()
  @Roles("ADMIN")
  create(@Body() dto: any, @CurrentUser("id") userId: string) {
    return this.organizationService.create({ ...dto, adminId: userId });
  }

  @Get()
  @Roles("ADMIN", "INSTRUCTOR", "STUDENT")
  getMyOrg(@CurrentUser("id") userId: string) {
    return this.organizationService.findByUser(userId);
  }

  @Get(":id")
  @Roles("ADMIN")
  getOrg(@Param("id") id: string) {
    return this.organizationService.findById(id);
  }

  @Post(":id/courses")
  @Roles("ADMIN")
  assignCourses(
    @Param("id") id: string,
    @Body() dto: { courseIds: string[] },
    @CurrentUser("id") userId: string,
  ) {
    return this.organizationService.assignCourses(id, dto.courseIds, userId);
  }

  @Get(":id/analytics")
  @Roles("ADMIN")
  getAnalytics(@Param("id") id: string) {
    return this.organizationService.getAnalytics(id);
  }

  // ─── Team Management ───

  @Get(":id/members")
  @Roles("ADMIN")
  getMembers(@Param("id") id: string) {
    return this.teamService.getMembers(id);
  }

  @Post(":id/members")
  @Roles("ADMIN")
  inviteMember(@Param("id") id: string, @Body("email") email: string) {
    return this.teamService.inviteMember(id, email, "system");
  }

  @Delete(":id/members/:userId")
  @Roles("ADMIN")
  removeMember(@Param("id") id: string, @Param("userId") userId: string) {
    return this.teamService.removeMember(id, userId);
  }

  @Get(":id/members/:userId/progress")
  @Roles("ADMIN")
  getMemberProgress(@Param("id") id: string, @Param("userId") userId: string) {
    return this.teamService.getMemberProgress(id, userId);
  }
}
