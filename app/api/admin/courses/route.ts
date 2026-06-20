import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if ((session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = 10;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status && ["DRAFT", "PUBLISHED", "ARCHIVED"].includes(status)) {
      where.status = status;
    }

    const [courses, total] = await Promise.all([
      db.course.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          instructor: { select: { name: true, email: true } },
          category: { select: { name: true } },
          _count: { select: { enrollments: true, sections: true } },
        },
      }),
      db.course.count({ where }),
    ]);

    return NextResponse.json({ courses, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    console.error("[ADMIN_COURSES_GET]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
