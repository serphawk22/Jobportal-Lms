import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import { StudentLiveClassesClient } from "@/components/live-classes/StudentLiveClassesClient";

export default async function StudentLiveClassesPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const role = String(session.user.role || "").toUpperCase();
  if (role !== "STUDENT" && role !== "ADMIN") redirect("/login");

  const content = <StudentLiveClassesClient />;

  return <DashboardLayout role="STUDENT">{content}</DashboardLayout>;
}
