/**
 * Server-side guard for authenticated routes.
 * Redirects to the fallback page when the user is missing or lacks the required role.
 */

import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: string | string[];
  fallbackRedirect?: string;
}

export async function ProtectedRoute({
  children,
  requiredRole,
  fallbackRedirect = "/login",
}: ProtectedRouteProps) {
  const session = await getSession();

  // Check if user is authenticated
  if (!session?.user) {
    redirect(fallbackRedirect);
  }

  // Check if user has required role
  if (requiredRole) {
    const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    if (!allowedRoles.includes(session.user.role)) {
      redirect(fallbackRedirect);
    }
  }

  return <>{children}</>;
}
