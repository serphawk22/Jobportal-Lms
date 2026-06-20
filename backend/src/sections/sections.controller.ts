import {
  Controller,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { SectionsService } from "./sections.service";
import { CreateSectionDto, UpdateSectionDto } from "./dto/section.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { Request } from "express";

@ApiTags("Sections")
@Controller("sections")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("INSTRUCTOR", "ADMIN")
@ApiBearerAuth()
export class SectionsController {
  constructor(private readonly sectionsService: SectionsService) {}

  @Post()
  @ApiOperation({ summary: "Create a section" })
  create(@Body() dto: CreateSectionDto) {
    return this.sectionsService.create(dto);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update a section" })
  update(@Param("id") id: string, @Body() dto: UpdateSectionDto) {
    return this.sectionsService.update(id, dto);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete a section" })
  remove(@Param("id") id: string) {
    return this.sectionsService.remove(id);
  }
}
