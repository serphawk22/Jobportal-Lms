import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { randomBytes } from "crypto";

@Injectable()
export class AffiliateService {
  constructor(private readonly prisma: PrismaService) {}

  async enroll(userId: string) {
    const existing = await this.prisma.affiliate.findUnique({
      where: { userId },
    });
    if (existing) return existing;

    const code = randomBytes(4).toString("hex").toUpperCase();
    return this.prisma.affiliate.create({
      data: { userId, code },
    });
  }

  async getStats(userId: string) {
    return this.prisma.affiliate.findUnique({
      where: { userId },
      include: {
        _count: { select: { referrals: true } },
      },
    });
  }

  async trackReferral(affiliateCode: string, referredEmail: string, orderId?: string) {
    const affiliate = await this.prisma.affiliate.findUnique({
      where: { code: affiliateCode },
    });
    if (!affiliate) return;

    await this.prisma.affiliateReferral.create({
      data: {
        affiliateId: affiliate.id,
        referredId: "", // Will be filled when user registers
        orderId,
        commission: 0, // Calculated when order is paid
      },
    });
  }

  async getReferrals(userId: string) {
    const affiliate = await this.prisma.affiliate.findUnique({
      where: { userId },
    });
    if (!affiliate) return [];

    return this.prisma.affiliateReferral.findMany({
      where: { affiliateId: affiliate.id },
      orderBy: { createdAt: "desc" },
    });
  }
}
