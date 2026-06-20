import { signOut } from "@/lib/auth";
import { buildLogoutCookieClears } from "@/lib/auth-logout";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ success: true });

  for (const cookie of buildLogoutCookieClears()) {
    response.cookies.set(cookie.name, "", {
      ...cookie.options,
      expires: new Date(0),
    });
  }

  try {
    await signOut({ redirect: false });
    return response;
  } catch (error) {
    console.error("Logout error:", error);
    return response;
  }
}
