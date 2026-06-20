import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { nanoid } from "nanoid";

@Injectable()
export class OrganizationService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    name: string;
    email?: string;
    description?: string;
    adminId: string;
  }) {
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

    const org = await this.prisma.organization.create({
      data: {
        name: data.name,
        slug: `${slug}-${nanoid(6)}`,
        email: data.email,
        description: data.description,
      },
    });

    // Add admin as organization admin
    await this.prisma.organizationMember.create({
      data: {
        organizationId: org.id,
        userId: data.adminId,
        role: "ADMIN",
      },
    });

    return org;
  }

  async findById(id: string) {
    return this.prisma.organization.findUnique({
      where: { id },
      include: {
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, avatar: true, role: true } },
          },
        },
        _count: { select: { members: true } },
      },
    });
  }

  async findByUser(userId: string) {
    return this.prisma.organization.findFirst({
      where: {
        members: { some: { userId } },
      },
      include: {
        _count: { select: { members: true, courses: true } },
      },
    });
  }

  async assignCourses(orgId: string, courseIds: string[], assignedBy: string) {
    await this.prisma.organizationCourse.createMany({
      data: courseIds.map((courseId) => ({
        organizationId: orgId,
        courseId,
        assignedBy,
      })),
      skipDuplicates: true,
    });

    // Auto-enroll all members
    const members = await this.prisma.organizationMember.findMany({
      where: { organizationId: orgId },
    });

    for (const member of members) {
      for (const courseId of courseIds) {
        await this.prisma.enrollment.upsert({
          where: { userId_courseId: { userId: member.userId, courseId } },
          update: { source: "ORGANIZATION" },
          create: {
            userId: member.userId,
            courseId,
            source: "ORGANIZATION",
          },
        });
      }
    }

    return { assigned: courseIds.length, membersEnrolled: members.length };
  }

  async getAnalytics(orgId: string) {
    const members = await this.prisma.organizationMember.findMany({
      where: { organizationId: orgId },
      include: {
        user: {
          include: {
            enrollments: {
              include: { course: { select: { id: true, title: true, totalDuration: true } } },
            },
            progress: { where: { completed: true } },
          },
        },
      },
    });

    const totalMembers = members.length;
    const activeMembers = members.filter((m) => {
      const recentActivity = m.user.enrollments.some(
        (e) => e.lastAccessedAt > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      );
      return recentActivity;
    }).length;

    const totalEnrollments = members.reduce(
      (sum, m) => sum + m.user.enrollments.length,
      0,
    );
    const totalCompleted = members.reduce(
      (sum, m) => sum + m.user.progress.length,
      0,
    );

    return {
      totalMembers,
      activeMembers,
      totalEnrollments,
      totalCompleted,
      completionRate: totalEnrollments > 0
        ? Math.round((totalCompleted / totalEnrollments) * 100)
        : 0,
    };
  }
}
