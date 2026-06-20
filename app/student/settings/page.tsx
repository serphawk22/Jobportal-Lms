import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import { StudentSettingsPage } from "@/components/student/settings/StudentSettingsPage";

export default async function StudentSettingsRoute() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const role = String(session.user.role || "").toUpperCase();
  if (role !== "STUDENT" && role !== "ADMIN") redirect("/login");

  return (
    <DashboardLayout role="STUDENT">
      <StudentSettingsPage />
    </DashboardLayout>
  );
}
