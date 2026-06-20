import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const [
      totalUsers,
      totalCourses,
      totalEnrollments,
      totalRevenue,
      instructorsCount,
      studentsCount,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.course.count(),
      this.prisma.enrollment.count(),
      this.prisma.order.aggregate({ _sum: { totalAmount: true } }),
      this.prisma.user.count({ where: { role: "INSTRUCTOR" } }),
      this.prisma.user.count({ where: { role: "STUDENT" } }),
    ]);

    return {
      totalUsers,
      totalCourses,
      totalEnrollments,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      instructorsCount,
      studentsCount,
    };
  }

  async getUsers(page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          avatar: true,
          createdAt: true,
          _count: { select: { courses: true, enrollments: true, orders: true } },
        },
      }),
      this.prisma.user.count(),
    ]);

    return { users, total, page, totalPages: Math.ceil(total / limit) };
  }

  async changeUserRole(id: string, role: string) {
    const validRoles = ["STUDENT", "INSTRUCTOR", "ADMIN"];

    if (!validRoles.includes(role)) {
      throw new BadRequestException("Invalid role");
    }

    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    return this.prisma.user.update({
      where: { id },
      data: { role: role as any },
      select: { id: true, name: true, email: true, role: true },
    });
  }

  async getCourses(page: number, limit: number) {
    const skip = (page - 1) * limit;

    const [courses, total] = await Promise.all([
      this.prisma.course.findMany({
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          instructor: { select: { id: true, name: true, email: true } },
          category: { select: { name: true } },
          _count: { select: { enrollments: true, sections: true } },
        },
      }),
      this.prisma.course.count(),
    ]);

    return { courses, total, page, totalPages: Math.ceil(total / limit) };
  }

  async approveCourse(id: string, status: string) {
    const validStatuses = ["DRAFT", "PUBLISHED", "ARCHIVED"];

    if (!validStatuses.includes(status)) {
      throw new BadRequestException("Invalid status");
    }

    const course = await this.prisma.course.findUnique({ where: { id } });

    if (!course) {
      throw new NotFoundException("Course not found");
    }

    return this.prisma.course.update({
      where: { id },
      data: { status: status as any },
    });
  }
}
