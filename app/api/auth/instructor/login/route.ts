import { NextResponse } from "next/server";
import { loginWithPassword } from "@/lib/local-auth";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Missing required fields", message: "Missing required fields" },
        { status: 400 }
      );
    }

    const result = await loginWithPassword(email, password, {
      requiredRole: "INSTRUCTOR",
    });

    if ("error" in result) {
      return NextResponse.json(
        { error: result.error, message: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("[INSTRUCTOR_LOGIN_ERROR]", error);
    return NextResponse.json(
      { error: "Internal server error", message: "Internal server error" },
      { status: 500 }
    );
  }
}
