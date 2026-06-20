import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class TeamService {
  constructor(private readonly prisma: PrismaService) {}

  async addMember(organizationId: string, userId: string, role: string = "MEMBER") {
    return this.prisma.organizationMember.create({
      data: { organizationId, userId, role: role as any },
    });
  }

  async removeMember(organizationId: string, userId: string) {
    return this.prisma.organizationMember.deleteMany({
      where: { organizationId, userId },
    });
  }

  async updateRole(organizationId: string, userId: string, role: string) {
    return this.prisma.organizationMember.updateMany({
      where: { organizationId, userId },
      data: { role: role as any },
    });
  }

  async inviteMember(organizationId: string, email: string, invitedBy: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new Error("User not found. Invite them to register first.");

    const existing = await this.prisma.organizationMember.findUnique({
      where: { organizationId_userId: { organizationId, userId: user.id } },
    });
    if (existing) throw new Error("User is already a member");

    return this.prisma.organizationMember.create({
      data: { organizationId, userId: user.id, role: "MEMBER" },
    });
  }

  async getMembers(organizationId: string) {
    return this.prisma.organizationMember.findMany({
      where: { organizationId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            role: true,
            createdAt: true,
          },
        },
      },
      orderBy: { joinedAt: "desc" },
    });
  }

  async getMemberProgress(organizationId: string, memberId: string) {
    return this.prisma.enrollment.findMany({
      where: { userId: memberId },
      include: {
        course: {
          select: { id: true, title: true, thumbnail: true, totalDuration: true },
        },
        _count: { select: { progress: true } },
      },
    });
  }
}
