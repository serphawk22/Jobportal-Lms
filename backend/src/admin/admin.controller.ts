import {
  Controller,
  Get,
  Patch,
  Param,
  Query,
  UseGuards,
  Body,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { AdminService } from "./admin.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";

@ApiTags("Admin")
@Controller("admin")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("ADMIN")
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("stats")
  @ApiOperation({ summary: "Get platform statistics" })
  getStats() {
    return this.adminService.getStats();
  }

  @Get("users")
  @ApiOperation({ summary: "Get paginated user list" })
  getUsers(@Query("page") page: number, @Query("limit") limit: number) {
    return this.adminService.getUsers(page || 1, limit || 20);
  }

  @Patch("users/:id/role")
  @ApiOperation({ summary: "Change user role" })
  changeRole(@Param("id") id: string, @Body("role") role: string) {
    return this.adminService.changeUserRole(id, role);
  }

  @Get("courses")
  @ApiOperation({ summary: "Get all courses with status" })
  getCourses(@Query("page") page: number, @Query("limit") limit: number) {
    return this.adminService.getCourses(page || 1, limit || 20);
  }

  @Patch("courses/:id/approve")
  @ApiOperation({ summary: "Approve or reject a course" })
  approveCourse(
    @Param("id") id: string,
    @Body("status") status: string
  ) {
    return this.adminService.approveCourse(id, status);
  }
}
