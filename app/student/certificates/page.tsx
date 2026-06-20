import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/session";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import { Award, ArrowRight } from "lucide-react";

export default async function CertificatesPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const role = String(session.user.role || "").toUpperCase();
  if (role !== "STUDENT" && role !== "ADMIN") redirect("/login");

  const content = (
    <>
      <div className="border-b bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 dark:from-amber-950/40 dark:via-yellow-950/40 dark:to-orange-950/40">
        <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-14">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight flex items-center gap-3">
              <Award className="h-8 w-8 sm:h-10 sm:w-10 text-amber-500" />
              Certificates
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Showcase your achievements
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-14">
        <div className="flex flex-col items-center justify-center py-16 sm:py-24">
          <div className="rounded-full bg-amber-100 dark:bg-amber-950/30 p-6 sm:p-8 mb-6">
            <Award className="h-12 w-12 sm:h-16 sm:w-16 text-amber-600 dark:text-amber-400" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold mb-2 text-center">No certificates yet</h2>
          <p className="text-sm sm:text-base text-muted-foreground text-center max-w-md mb-8">
            Start learning today and earn certificates as you complete courses. Each certificate represents your commitment to growth and learning.
          </p>
          <Link
            href="/student/courses"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 px-5 sm:px-6 py-3 text-sm sm:text-base font-semibold text-white transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            Browse & Enroll in Courses
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </>
  );

  return <DashboardLayout role="STUDENT">{content}</DashboardLayout>;
}
