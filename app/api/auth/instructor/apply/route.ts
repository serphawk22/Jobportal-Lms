import { NextResponse } from "next/server";
import { registerWithPassword } from "@/lib/local-auth";

export async function POST(req: Request) {
  try {
    const {
      name,
      email,
      password,
      specialization,
      experience,
      linkedin,
      bio,
    } = await req.json();

    if (!name || !email || !password || !specialization || !linkedin || !bio) {
      return NextResponse.json(
        { error: "Missing required fields", message: "Missing required fields" },
        { status: 400 }
      );
    }

    const result = await registerWithPassword({
      name,
      email,
      password,
      role: "INSTRUCTOR",
      bio: JSON.stringify({ specialization, experience, linkedin, bio }),
    });

    if ("error" in result) {
      return NextResponse.json(
        { error: result.error, message: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(
      {
        message:
          "Application submitted successfully. We will review it within 48 hours.",
        user: result.user,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[INSTRUCTOR_APPLY_ERROR]", error);
    return NextResponse.json(
      { error: "Internal server error", message: "Internal server error" },
      { status: 500 }
    );
  }
}
