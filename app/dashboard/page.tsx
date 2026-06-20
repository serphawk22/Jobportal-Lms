import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");

  const role = (session.user.role || "STUDENT").toLowerCase();
  const redirectMap: Record<string, string> = {
    admin: "/admin/dashboard",
    instructor: "/instructor/dashboard",
    student: "/student/dashboard",
  };
  redirect(redirectMap[role] || "/student/dashboard");
}
