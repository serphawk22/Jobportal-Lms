import { NextResponse } from "next/server";
import { createToken } from "@/lib/local-auth";

export async function POST() {
  return NextResponse.json({
    accessToken: createToken(),
    refreshToken: createToken(),
  });
}
