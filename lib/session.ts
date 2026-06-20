import { cache } from "react";
import { auth } from "@/lib/auth";
import { getAuthFromHeaders } from "@/lib/auth-header";

export const getSession = cache(async () => {
  const headerAuth = await getAuthFromHeaders();
  if (headerAuth?.role && headerAuth.role !== "unknown") {
    return {
      user: { id: headerAuth.userId ?? "", role: String(headerAuth.role).toUpperCase(), name: headerAuth.name ?? null },
      expires: "",
    };
  }

  const session = await auth();
  return session;
});
