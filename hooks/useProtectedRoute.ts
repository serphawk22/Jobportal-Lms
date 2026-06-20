/**
 * useProtectedRoute Hook
 * 
 * Client-side hook for checking authentication and role-based access in Client Components
 * 
 * Usage:
 * ```tsx
 * "use client";
 * import { useProtectedRoute } from "@/hooks/useProtectedRoute";
 * 
 * export function MyComponent() {
 *   const { user, isAuthenticated, loading } = useProtectedRoute("STUDENT");
 *   
 *   if (loading) return <div>Loading...</div>;
 *   if (!isAuthenticated) return <div>Not authenticated</div>;
 *   
 *   return <div>Welcome {user?.name}</div>;
 * }
 * ```
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

interface UseProtectedRouteOptions {
  requiredRole?: string | string[];
  fallbackRedirect?: string;
  skipRedirect?: boolean;
}

export function useProtectedRoute(options: UseProtectedRouteOptions = {}) {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const {
    requiredRole,
    fallbackRedirect = "/login",
    skipRedirect = false,
  } = options;

  useEffect(() => {
    // Small delay to ensure hydration
    const timer = setTimeout(() => {
      setLoading(false);

      if (!skipRedirect) {
        // Check authentication
        if (!isAuthenticated || !user) {
          router.push(fallbackRedirect);
          return;
        }

        // Check role
        if (requiredRole) {
          const userRole = String(user?.role || "").toUpperCase();
          const allowedRoles = (Array.isArray(requiredRole) ? requiredRole : [requiredRole]).map((role) =>
            String(role).toUpperCase()
          );
          if (!allowedRoles.includes(userRole)) {
            router.push(fallbackRedirect);
          }
        }
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [isAuthenticated, user, requiredRole, fallbackRedirect, router, skipRedirect]);

  return {
    user,
    isAuthenticated,
    loading,
    hasRequiredRole: requiredRole
      ? (() => {
          const userRole = String(user?.role || "").toUpperCase();
          const allowedRoles = (Array.isArray(requiredRole) ? requiredRole : [requiredRole]).map((role) =>
            String(role).toUpperCase()
          );
          return allowedRoles.includes(userRole);
        })()
      : true,
  };
}
