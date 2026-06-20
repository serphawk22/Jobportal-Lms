import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import { InstructorLiveClassesClient } from "@/components/live-classes/InstructorLiveClassesClient";

export default async function InstructorLiveClassesPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const role = session.user.role;
  if (role !== "INSTRUCTOR" && role !== "ADMIN") redirect("/login");

  const content = <InstructorLiveClassesClient userId={session.user.id!} userName={session.user.name || "Instructor"} />;

  return <DashboardLayout role="INSTRUCTOR">{content}</DashboardLayout>;
}
