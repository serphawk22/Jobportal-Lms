import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getSession } from "@/lib/session";
import { db } from "@/lib/db";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import {
  BookOpen,
  Award,
  TrendingUp,
  ArrowRight,
  Zap,
  CheckCircle2,
  PlayCircle,
  BarChart3,
  ChevronRight,
  Sparkles,
  Clock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/button";

function StatCard({ label, value, icon: Icon, color }: { label: string; value: string; icon: React.ElementType; color: string }) {
  return (
    <Card className="group relative overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <div className={`absolute inset-0 opacity-[0.03] ${color}`} />
      <CardContent className="p-5 sm:p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="text-3xl font-bold tracking-tight sm:text-4xl">{value}</p>
          </div>
          <div className={`rounded-xl p-3 ${color}`}>
            <Icon className="h-5 w-5 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default async function StudentDashboardPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const role = String(session.user.role || "").toUpperCase();
  if (role !== "STUDENT" && role !== "ADMIN") redirect("/login");

  const userId = session.user.id;

  const enrollments = await db.enrollment.findMany({
    where: { userId },
    include: {
      course: {
        select: { id: true, title: true, slug: true, thumbnail: true, level: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const certificates = await db.certificate.count({ where: { userId } });

  const enrolledCount = enrollments.length;
  const stats = [
    { label: "Enrolled Courses", value: String(enrolledCount), icon: BookOpen, color: "bg-gradient-to-br from-blue-500 to-cyan-600" },
    { label: "In Progress", value: String(enrolledCount), icon: Zap, color: "bg-gradient-to-br from-yellow-500 to-orange-600" },
    { label: "Completed", value: "0", icon: CheckCircle2, color: "bg-gradient-to-br from-green-500 to-emerald-600" },
    { label: "Certificates", value: String(certificates), icon: Award, color: "bg-gradient-to-br from-purple-500 to-pink-600" },
  ];

  const content = (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8">
      <Card className="relative overflow-hidden border-none bg-gradient-to-br from-primary/5 via-primary/10 to-primary/5">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-transparent" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-primary/10 blur-2xl" />
        <CardContent className="relative flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <Badge variant="premium">Student Dashboard</Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
              Welcome back, {session.user.name ?? "Student"}
            </h1>
            <p className="text-sm text-muted-foreground sm:text-base">
              Continue your learning journey and master new skills
            </p>
          </div>
          <div className="flex shrink-0 gap-3">
            <Button asChild variant="gradient" size="lg" className="group">
              <Link href="/courses">
                Browse Courses
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">My Courses</h2>
            <p className="text-sm text-muted-foreground">Continue where you left off</p>
          </div>
          {enrolledCount > 0 && (
            <Button asChild variant="ghost" size="sm" className="text-primary">
              <Link href="/student/courses">
                View all
                <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          )}
        </div>
        {enrolledCount === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center py-12 text-center">
              <div className="mb-4 rounded-2xl bg-muted/50 p-4">
                <BookOpen className="h-8 w-8 text-muted-foreground/60" />
              </div>
              <h3 className="mb-1 text-lg font-semibold">No courses enrolled yet</h3>
              <p className="mb-6 max-w-sm text-sm text-muted-foreground">Browse our course catalog and enroll in a course to get started.</p>
              <Button asChild variant="gradient" size="sm">
                <Link href="/courses">
                  Browse Courses
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {enrollments.slice(0, 6).map((enrollment) => (
              <Link key={enrollment.id} href={`/courses/${enrollment.course.slug}`}>
                <Card className="group h-full overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-lg">
                  <div className="relative aspect-video bg-muted">
                    {enrollment.course.thumbnail ? (
                      <Image src={enrollment.course.thumbnail} alt={enrollment.course.title} fill className="object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <PlayCircle className="h-10 w-10 text-muted-foreground/40" />
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold line-clamp-1 group-hover:text-primary transition-colors">
                      {enrollment.course.title}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground capitalize">{enrollment.course.level.toLowerCase()}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-primary" />
              Learning Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-4 py-8 text-center">
              <div className="relative inline-flex items-center justify-center">
                <svg width={120} height={120} className="-rotate-90">
                  <circle cx={60} cy={60} r={52} fill="none" stroke="hsl(var(--muted))" strokeWidth={8} />
                  <circle cx={60} cy={60} r={52} fill="none" stroke="hsl(var(--primary))" strokeWidth={8} strokeLinecap="round" strokeDasharray={326.7} strokeDashoffset={326.7} className="transition-all duration-1000 ease-out" />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-2xl font-bold">0%</span>
                  <span className="text-xs text-muted-foreground">overall</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Start a course to track your progress</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BarChart3 className="h-5 w-5 text-primary" />
              Weekly Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-6 py-4 text-center">
              <div className="flex h-32 items-end gap-2 sm:gap-3">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                  <div key={day} className="flex flex-col items-center gap-2">
                    <div className="w-8 rounded-lg bg-primary/20 sm:w-10" style={{ height: "24px" }} />
                    <span className="text-xs text-muted-foreground">{day}</span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">No activity this week</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Certificates</h2>
            <p className="text-sm text-muted-foreground">Earn certificates by completing courses</p>
          </div>
        </div>
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center py-12 text-center">
            <div className="mb-4 rounded-2xl bg-muted/50 p-4">
              <Award className="h-8 w-8 text-muted-foreground/60" />
            </div>
            <h3 className="mb-1 text-lg font-semibold">No certificates yet</h3>
            <p className="mb-6 max-w-sm text-sm text-muted-foreground">Complete courses to earn certificates and showcase your skills</p>
            <Button asChild variant="gradient" size="sm">
              <Link href="/courses">
                Start Learning
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );

  return <DashboardLayout role="STUDENT">{content}</DashboardLayout>;
}
