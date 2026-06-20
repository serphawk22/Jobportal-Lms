import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { CoursesService } from "./courses.service";
import { CreateCourseDto, UpdateCourseDto, FilterCourseDto } from "./dto/course.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { Request } from "express";

@ApiTags("Courses")
@Controller("courses")
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Get()
  @ApiOperation({ summary: "Get published courses with filters" })
  findAll(@Query() filter: FilterCourseDto) {
    return this.coursesService.findAll(filter);
  }

  @Get(":slug")
  @ApiOperation({ summary: "Get course by slug" })
  findOne(@Param("slug") slug: string) {
    return this.coursesService.findBySlug(slug);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("INSTRUCTOR", "ADMIN")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create a course (instructor only)" })
  create(@Req() req: Request, @Body() dto: CreateCourseDto) {
    return this.coursesService.create((req.user as any).id, dto);
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("INSTRUCTOR", "ADMIN")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update a course (instructor only)" })
  update(
    @Req() req: Request,
    @Param("id") id: string,
    @Body() dto: UpdateCourseDto
  ) {
    return this.coursesService.update(id, (req.user as any).id, (req.user as any).role, dto);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("INSTRUCTOR", "ADMIN")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete a course (instructor only)" })
  remove(@Req() req: Request, @Param("id") id: string) {
    return this.coursesService.remove(id, (req.user as any).id, (req.user as any).role);
  }

  @Patch(":id/publish")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("INSTRUCTOR", "ADMIN")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Toggle course publish status" })
  publish(@Req() req: Request, @Param("id") id: string, @Body("status") status: string) {
    return this.coursesService.publish(id, (req.user as any).id, (req.user as any).role, status);
  }
}
