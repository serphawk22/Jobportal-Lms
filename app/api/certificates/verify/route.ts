import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const certificateId = searchParams.get("id");

    if (!certificateId) {
      return NextResponse.json(
        { valid: false, error: "Certificate ID required" },
        { status: 400 },
      );
    }

    const certificate = await db.certificate.findUnique({
      where: { certificateId },
      include: {
        user: { select: { name: true, email: true } },
        course: { select: { title: true, slug: true } },
      },
    });

    if (!certificate) {
      return NextResponse.json(
        { valid: false, error: "Certificate not found" },
        { status: 404 },
      );
    }

    if (certificate.revokedAt) {
      return NextResponse.json(
        {
          valid: false,
          revoked: true,
          revokedAt: certificate.revokedAt,
          error: "Certificate has been revoked",
        },
        { status: 410 },
      );
    }

    return NextResponse.json({
      valid: true,
      certificate: {
        id: certificate.certificateId,
        recipientName: certificate.user.name,
        recipientEmail: certificate.user.email,
        courseTitle: certificate.course.title,
        issuedAt: certificate.issuedAt,
        grade: certificate.grade,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { valid: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
