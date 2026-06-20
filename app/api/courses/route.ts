import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const level = searchParams.get("level");
    const price = searchParams.get("price");
    const q = searchParams.get("q");
    const sort = searchParams.get("sort") || "newest";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = 12;
    const skip = (page - 1) * limit;

    const where: any = { status: "PUBLISHED" };

    if (category) where.category = { slug: category };
    if (level) where.level = level.toUpperCase();
    if (price === "free") where.price = 0;
    if (price === "paid") where.price = { gt: 0 };
    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ];
    }

    let orderBy: any = { createdAt: "desc" };
    switch (sort) {
      case "popular":
        orderBy = { enrollments: { _count: "desc" } };
        break;
      case "price-asc":
        orderBy = { price: "asc" };
        break;
      case "price-desc":
        orderBy = { price: "desc" };
        break;
    }

    const [courses, total] = await Promise.all([
      db.course.findMany({
        where,
        include: {
          instructor: { select: { name: true, avatar: true } },
          category: { select: { name: true, slug: true } },
          reviews: { select: { rating: true } },
          enrollments: { select: { id: true } },
          sections: {
            include: { lessons: { select: { id: true, duration: true } } },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.course.count({ where }),
    ]);

    return NextResponse.json({
      courses,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("[COURSES_GET]", error);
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
    const userRole = (session.user as any).role;
    if (userRole !== "INSTRUCTOR" && userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { title, description, categoryId, level, price, thumbnail } = body;

    if (!title || !description || !categoryId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    let slug = slugify(title);
    const existing = await db.course.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    const course = await db.course.create({
      data: {
        title,
        slug,
        description,
        categoryId,
        level: level || "BEGINNER",
        price: price || 0,
        thumbnail: thumbnail || null,
        instructorId: userId,
      },
    });

    return NextResponse.json(course, { status: 201 });
  } catch (error) {
    console.error("[COURSES_POST]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
