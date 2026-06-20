import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");
    const check = searchParams.get("check");

    if (courseId && check === "true") {
      const certificate = await db.certificate.findUnique({
        where: { userId_courseId: { userId, courseId } },
      });
      return NextResponse.json({ hasCertificate: !!certificate, certificate });
    }

    const certificates = await db.certificate.findMany({
      where: { userId },
      include: {
        course: {
          select: { id: true, title: true, slug: true, thumbnail: true },
        },
      },
      orderBy: { issuedAt: "desc" },
    });

    return NextResponse.json(certificates);
  } catch (error) {
    console.error("[CERTIFICATES_GET]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const formData = await req.formData();
    const courseId = formData.get("courseId") as string;

    if (!courseId) {
      const body = await req.json().catch(() => ({}));
      if (!body.courseId) {
        return NextResponse.json(
          { error: "Course ID required" },
          { status: 400 }
        );
      }
    }

    const cid = courseId || (await req.json().then((b) => b.courseId));
    if (!cid) {
      return NextResponse.json(
        { error: "Course ID required" },
        { status: 400 }
      );
    }

    const enrollment = await db.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId: cid } },
    });

    if (!enrollment) {
      return NextResponse.json(
        { error: "Not enrolled in this course" },
        { status: 403 }
      );
    }

    const courseLessons = await db.lesson.count({
      where: { section: { courseId: cid } },
    });

    const completedLessons = await db.progress.count({
      where: { userId, lesson: { section: { courseId: cid } }, completed: true },
    });

    if (completedLessons < courseLessons) {
      return NextResponse.json(
        { error: "Complete all lessons first" },
        { status: 400 }
      );
    }

    const existing = await db.certificate.findUnique({
      where: { userId_courseId: { userId, courseId: cid } },
    });

    if (existing) {
      return NextResponse.json(existing);
    }

    const certificate = await db.certificate.create({
      data: { userId, courseId: cid },
    });

    return NextResponse.json(certificate, { status: 201 });
  } catch (error) {
    console.error("[CERTIFICATES_POST]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
