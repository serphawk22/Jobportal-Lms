import crypto from "crypto";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

type LoginOptions = {
  requiredRole?: "STUDENT" | "INSTRUCTOR" | "ADMIN";
};

type RegisterInput = {
  name: string;
  email: string;
  password: string;
  role?: "STUDENT" | "INSTRUCTOR" | "ADMIN";
  bio?: string;
};

export function createToken() {
  return crypto.randomBytes(32).toString("hex");
}

export async function loginWithPassword(
  email: string,
  password: string,
  options: LoginOptions = {}
) {
  const user = await db.user.findUnique({ where: { email } });

  if (!user || !user.password) {
    return { error: "Invalid credentials", status: 401 };
  }

  if (options.requiredRole && user.role !== options.requiredRole) {
    return { error: "Access Denied", status: 403 };
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return { error: "Invalid credentials", status: 401 };
  }

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    },
    accessToken: createToken(),
    refreshToken: createToken(),
  };
}

export async function registerWithPassword(input: RegisterInput) {
  const existing = await db.user.findUnique({ where: { email: input.email } });
  if (existing) {
    return { error: "Email already registered", status: 409 };
  }

  const hashedPassword = await bcrypt.hash(input.password, 12);
  const user = await db.user.create({
    data: {
      name: input.name,
      email: input.email,
      password: hashedPassword,
      role: input.role ?? "STUDENT",
      bio: input.bio,
    },
  });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    },
    accessToken: createToken(),
    refreshToken: createToken(),
  };
}
