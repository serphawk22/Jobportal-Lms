import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const course = await db.course.findUnique({
      where: { id },
      include: {
        instructor: {
          select: { id: true, name: true, avatar: true, bio: true },
        },
        category: { select: { id: true, name: true, slug: true } },
        sections: {
          orderBy: { order: "asc" },
          include: {
            lessons: { orderBy: { order: "asc" } },
          },
        },
        reviews: {
          include: { user: { select: { name: true, avatar: true } } },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
        _count: {
          select: { enrollments: true, reviews: true, sections: true },
        },
      },
    });

    if (!course) {
      return NextResponse.json(
        { error: "Course not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(course);
  } catch (error) {
    console.error("[COURSE_GET]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const userRole = (session.user as any).role;

    const course = await db.course.findUnique({ where: { id } });
    if (!course) {
      return NextResponse.json(
        { error: "Course not found" },
        { status: 404 }
      );
    }

    if (course.instructorId !== userId && userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();

    const updatedCourse = await db.$transaction(async (tx) => {
      const updated = await tx.course.update({
        where: { id },
        data: {
          title: body.title !== undefined ? body.title : undefined,
          description:
            body.description !== undefined ? body.description : undefined,
          categoryId:
            body.categoryId !== undefined ? body.categoryId : undefined,
          level: body.level !== undefined ? body.level : undefined,
          price: body.price !== undefined ? body.price : undefined,
          thumbnail:
            body.thumbnail !== undefined ? body.thumbnail : undefined,
          status:
            body.status !== undefined ? body.status : undefined,
        },
      });

      if (body.sections !== undefined) {
        await tx.lesson.deleteMany({
          where: { section: { courseId: id } },
        });
        await tx.section.deleteMany({ where: { courseId: id } });

        for (const section of body.sections) {
          const createdSection = await tx.section.create({
            data: {
              title: section.title,
              order: section.order,
              courseId: id,
            },
          });

          if (section.lessons && section.lessons.length > 0) {
            await tx.lesson.createMany({
              data: section.lessons.map((lesson: any) => ({
                title: lesson.title,
                videoUrl: lesson.videoUrl || null,
                duration: lesson.duration || null,
                isFree: lesson.isFree || false,
                order: lesson.order,
                sectionId: createdSection.id,
              })),
            });
          }
        }
      }

      return updated;
    });

    return NextResponse.json(updatedCourse);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[COURSE_PATCH]", message);
    return NextResponse.json({ error: message, detail: String(error) }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const userRole = (session.user as any).role;

    const course = await db.course.findUnique({ where: { id } });
    if (!course) {
      return NextResponse.json(
        { error: "Course not found" },
        { status: 404 }
      );
    }

    if (course.instructorId !== userId && userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await db.course.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[COURSE_DELETE]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
