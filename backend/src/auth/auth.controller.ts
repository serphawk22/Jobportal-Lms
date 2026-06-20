import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Req,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from "@nestjs/swagger";
import { AuthService } from "./auth.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { InstructorApplyDto } from "./dto/instructor-apply.dto";
import { AdminLoginDto } from "./dto/admin-login.dto";
import { JwtAuthGuard } from "./jwt-auth.guard";
import { Request } from "express";

@ApiTags("Auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  @ApiOperation({ summary: "Register a new user" })
  @ApiResponse({ status: 201, description: "User registered successfully" })
  @ApiResponse({ status: 409, description: "Email already exists" })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post("login")
  @ApiOperation({ summary: "Login and get JWT tokens" })
  @ApiResponse({ status: 200, description: "Login successful" })
  @ApiResponse({ status: 401, description: "Invalid credentials" })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post("instructor/apply")
  @ApiOperation({ summary: "Apply as an instructor" })
  @ApiResponse({ status: 201, description: "Application submitted" })
  @ApiResponse({ status: 409, description: "Email already exists" })
  instructorApply(@Body() dto: InstructorApplyDto) {
    return this.authService.instructorApply(dto);
  }

  @Post("instructor/login")
  @ApiOperation({ summary: "Instructor login" })
  @ApiResponse({ status: 200, description: "Login successful" })
  @ApiResponse({ status: 401, description: "Invalid credentials or not an instructor" })
  instructorLogin(@Body() dto: LoginDto) {
    return this.authService.instructorLogin(dto);
  }

  @Post("admin/login")
  @ApiOperation({ summary: "Admin login (admin only)" })
  @ApiResponse({ status: 200, description: "Login successful" })
  @ApiResponse({ status: 401, description: "Access Denied" })
  @ApiResponse({ status: 403, description: "Access Denied - not admin" })
  adminLogin(@Body() dto: AdminLoginDto) {
    return this.authService.adminLogin(dto);
  }

  @Post("refresh")
  @ApiOperation({ summary: "Refresh access token" })
  refresh(@Body("refreshToken") refreshToken: string) {
    return this.authService.refresh(refreshToken);
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get current authenticated user" })
  getProfile(@Req() req: Request) {
    return req.user;
  }
}
