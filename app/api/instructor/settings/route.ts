import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { bio: true },
    });

    let settings = {};
    if (user?.bio) {
      try {
        const parsed = JSON.parse(user.bio);
        settings = parsed.settings || {};
      } catch {}
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error("[SETTINGS_GET]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const body = await req.json();

    const user = await db.user.findUnique({
      where: { id: userId },
      select: { bio: true },
    });

    let bioData: Record<string, any> = {};
    if (user?.bio) {
      try {
        bioData = JSON.parse(user.bio);
      } catch {}
    }

    const allowedKeys = [
      "notifications",
      "teaching",
      "privacy",
    ];

    for (const key of allowedKeys) {
      if (body[key] !== undefined) {
        bioData.settings = bioData.settings || {};
        bioData.settings[key] = body[key];
      }
    }

    await db.user.update({
      where: { id: userId },
      data: { bio: JSON.stringify(bioData) },
    });

    return NextResponse.json(bioData.settings || {});
  } catch (error) {
    console.error("[SETTINGS_PATCH]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
