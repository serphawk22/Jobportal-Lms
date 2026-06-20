import { Controller, Get, Post, UseGuards, Req, Param } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { CertificatesService } from "./certificates.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Request } from "express";

@ApiTags("Certificates")
@Controller("certificates")
export class CertificatesController {
  constructor(private readonly certificatesService: CertificatesService) {}

  @Get("check/:courseId")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Check if user has certificate for a course" })
  check(@Req() req: Request, @Param("courseId") courseId: string) {
    return this.certificatesService.checkCertificate(
      (req.user as any).id,
      courseId
    );
  }

  @Post(":courseId")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Generate certificate for a completed course" })
  generate(@Req() req: Request, @Param("courseId") courseId: string) {
    return this.certificatesService.generate(
      (req.user as any).id,
      courseId
    );
  }
}
