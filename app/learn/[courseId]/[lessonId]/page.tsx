import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { VideoPlayer } from "@/components/course/VideoPlayer";
import { ProgressBar } from "@/components/ui/ProgressBar";
import {
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  Award,
} from "lucide-react";

interface LearnPageProps {
  params: Promise<{ courseId: string; lessonId: string }>;
}

async function getLearnData(courseId: string, lessonId: string, userId: string) {
  const enrollment = await db.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });

  if (!enrollment) redirect(`/courses/${courseId}`);

  const course = await db.course.findUnique({
    where: { id: courseId },
    include: {
      sections: {
        orderBy: { order: "asc" },
        include: {
          lessons: {
            orderBy: { order: "asc" },
            include: {
              progress: {
                where: { userId },
                select: { completed: true },
              },
            },
          },
        },
      },
      certificates: {
        where: { userId },
        select: { id: true },
      },
    },
  });

  if (!course) notFound();

  const allLessons = course.sections.flatMap((s) => s.lessons);
  const currentLesson = allLessons.find((l) => l.id === lessonId);
  if (!currentLesson) notFound();

  const currentIndex = allLessons.findIndex((l) => l.id === lessonId);
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  const completedCount = allLessons.filter(
    (l) => l.progress[0]?.completed
  ).length;
  const totalCount = allLessons.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);
  const isComplete = completedCount === totalCount;
  const hasCertificate = course.certificates.length > 0;

  return {
    course,
    currentLesson,
    prevLesson,
    nextLesson,
    completedCount,
    totalCount,
    progressPercent,
    isComplete,
    hasCertificate,
  };
}

export default async function LearnPage({ params }: LearnPageProps) {
  const session = await getSession();
  if (!session?.user) redirect("/login");

  const userId = session.user.id!;
  const { courseId, lessonId } = await params;
  const data = await getLearnData(courseId, lessonId, userId);

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <div className="border-b bg-background px-4 py-2">
        <div className="flex items-center gap-4">
          <Link
            href={`/courses/${data.course.slug}`}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            {data.course.title}
          </Link>
          <span className="text-muted-foreground">/</span>
          <span className="text-sm font-medium truncate">
            {data.currentLesson.title}
          </span>
        </div>
        <div className="mt-2 flex items-center gap-4">
          <ProgressBar
            value={data.progressPercent}
            className="flex-1"
            size="sm"
          />
          <span className="text-xs text-muted-foreground">
            {data.completedCount}/{data.totalCount} lessons
          </span>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <aside className="hidden w-80 shrink-0 overflow-y-auto border-r bg-background lg:block">
          <div className="p-4">
            <h3 className="mb-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Course Content
            </h3>
            {data.course.sections.map((section) => (
              <div key={section.id} className="mb-4">
                <p className="mb-1 text-sm font-medium">
                  {section.title}
                </p>
                <div className="space-y-0.5">
                  {section.lessons.map((lesson) => {
                    const isActive = lesson.id === lessonId;
                    const isCompleted = lesson.progress[0]?.completed;

                    return (
                      <Link
                        key={lesson.id}
                        href={`/learn/${courseId}/${lesson.id}`}
                        className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
                          isActive
                            ? "bg-primary/10 font-medium text-primary"
                            : "hover:bg-accent text-muted-foreground"
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-green-500" />
                        ) : (
                          <Circle className="h-4 w-4 shrink-0" />
                        )}
                        <span className="truncate">{lesson.title}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        <main className="flex flex-1 flex-col overflow-y-auto">
          <div className="flex-1 p-4 md:p-8">
            <h1 className="mb-4 text-xl font-bold">
              {data.currentLesson.title}
            </h1>
            {data.currentLesson.videoUrl ? (
              <VideoPlayer
                videoUrl={data.currentLesson.videoUrl}
                lessonId={data.currentLesson.id}
                courseId={courseId}
              />
            ) : (
              <div className="flex aspect-video items-center justify-center rounded-lg bg-muted">
                <p className="text-muted-foreground">No video available</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t bg-background px-4 py-4">
            <div>
              {data.prevLesson && (
                <Link
                  href={`/learn/${courseId}/${data.prevLesson.id}`}
                  className="inline-flex items-center gap-1 rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-accent"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Link>
              )}
            </div>
            <div className="flex items-center gap-2">
              {data.isComplete && !data.hasCertificate && (
                <form action="/api/certificates" method="POST">
                  <input type="hidden" name="courseId" value={courseId} />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
                  >
                    <Award className="h-4 w-4" />
                    Get Certificate
                  </button>
                </form>
              )}
              {data.nextLesson && (
                <Link
                  href={`/learn/${courseId}/${data.nextLesson.id}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
