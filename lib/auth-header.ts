import { cache } from "react";
import { headers } from "next/headers";

export const getAuthFromHeaders = cache(async () => {
  const headersList = await headers();
  const role = headersList.get("x-user-role");
  const userId = headersList.get("x-user-id");
  const name = headersList.get("x-user-name");
  return role ? { userId, role, name } : null;
});
