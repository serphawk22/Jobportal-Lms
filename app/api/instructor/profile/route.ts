import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any).role;
    if (userRole !== "INSTRUCTOR") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const userId = session.user.id;
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        bio: true,
        createdAt: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let parsedBio = {};
    if (user.bio) {
      try {
        parsedBio = JSON.parse(user.bio);
      } catch {
        parsedBio = { bio: user.bio };
      }
    }

    return NextResponse.json({ ...user, ...parsedBio, bio: undefined });
  } catch (error) {
    console.error("[INSTRUCTOR_PROFILE_GET]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any).role;
    if (userRole !== "INSTRUCTOR") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const userId = session.user.id;
    const body = await req.json();

    const updateData: any = {};

    if (body.name !== undefined) {
      if (typeof body.name !== "string" || body.name.trim().length < 2) {
        return NextResponse.json(
          { error: "Name must be at least 2 characters" },
          { status: 400 }
        );
      }
      updateData.name = body.name.trim();
    }

    if (body.avatar !== undefined) {
      updateData.avatar = body.avatar || null;
    }

    const bioFields: string[] = [];
    if (body.specialization !== undefined) bioFields.push("specialization");
    if (body.experience !== undefined) bioFields.push("experience");
    if (body.linkedin !== undefined) bioFields.push("linkedin");
    if (body.bio_text !== undefined) bioFields.push("bio");

    if (bioFields.length > 0) {
      const currentUser = await db.user.findUnique({
        where: { id: userId },
        select: { bio: true },
      });

      let currentBio: Record<string, any> = {};
      if (currentUser?.bio) {
        try {
          currentBio = JSON.parse(currentUser.bio);
        } catch {
          currentBio = { bio: currentUser.bio };
        }
      }

      if (body.specialization !== undefined)
        currentBio.specialization = body.specialization;
      if (body.experience !== undefined)
        currentBio.experience = body.experience;
      if (body.linkedin !== undefined)
        currentBio.linkedin = body.linkedin;
      if (body.bio_text !== undefined)
        currentBio.bio = body.bio_text;

      updateData.bio = JSON.stringify(currentBio);
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No fields to update" },
        { status: 400 }
      );
    }

    const updated = await db.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        bio: true,
      },
    });

    let parsedBio = {};
    if (updated.bio) {
      try {
        parsedBio = JSON.parse(updated.bio);
      } catch {
        parsedBio = { bio: updated.bio };
      }
    }

    return NextResponse.json({ ...updated, ...parsedBio, bio: undefined });
  } catch (error) {
    console.error("[INSTRUCTOR_PROFILE_PATCH]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
