import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const publicRoutes = [
  "/",
  "/courses",
  "/categories",
  "/pricing",
  "/about",
  "/auth/login",
  "/auth/register",
  "/instructor/login",
  "/instructor/auth/login",
  "/instructor/auth/register",
  "/admin/login",
];

const roleRoutes: Record<string, string[]> = {
  STUDENT: ["/student", "/learn"],
  INSTRUCTOR: ["/instructor"],
  ADMIN: ["/admin", "/learn"],
};

const roleDashboard: Record<string, string> = {
  STUDENT: "/student/dashboard",
  INSTRUCTOR: "/instructor/dashboard",
  ADMIN: "/admin/dashboard",
};

function isPublicRoute(pathname: string): boolean {
  return publicRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );
}

function hasRoleAccess(pathname: string, role: string): boolean {
  const allowedPrefixes = roleRoutes[role] ?? [];
  return allowedPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + "/")
  );
}

export async function proxy(request: NextRequest) {
  try {
    const { pathname } = request.nextUrl;

    // Public routes: allow through without any auth check
    if (isPublicRoute(pathname)) {
      return NextResponse.next();
    }

    // Get NextAuth JWT session token (works in Edge runtime via jose)
    const token = await getToken({
      req: request,
      secret: process.env.AUTH_SECRET,
    });

    // Auth pages (not in publicRoutes, e.g. /auth/reset-password):
    //   - Authenticated users → redirect to their dashboard
    //   - Unauthenticated users → allow through
    if (pathname.startsWith("/auth/")) {
      if (token) {
        const role = (token.role as string)?.toUpperCase() || "";
        const redirectTo = roleDashboard[role] || "/student/dashboard";
        return NextResponse.redirect(new URL(redirectTo, request.url));
      }
      return NextResponse.next();
    }

    // All other routes require authentication
    if (!token) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Role-based access control
    const role = (token.role as string)?.toUpperCase() || "";
    if (!hasRoleAccess(pathname, role)) {
      const dashboard = roleDashboard[role] || "/";
      return NextResponse.redirect(new URL(dashboard, request.url));
    }

    // Set user info headers for downstream Route Handlers / Server Components
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-user-role", role);
    requestHeaders.set("x-user-id", (token.sub ?? token.id ?? "") as string);
    requestHeaders.set("x-user-name", (token.name ?? "") as string);

    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  } catch (error) {
    console.error("[proxy] error:", error);
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
