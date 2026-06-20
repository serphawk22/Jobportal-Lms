import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import { InstructorSettingsClient } from "@/components/instructor/settings/InstructorSettingsClient";

export default async function InstructorSettingsPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const role = String((session.user as { role?: string })?.role || "").toUpperCase();
  if (role !== "INSTRUCTOR" && role !== "ADMIN") redirect("/login");

  return (
    <DashboardLayout role="INSTRUCTOR">
      <InstructorSettingsClient />
    </DashboardLayout>
  );
}
