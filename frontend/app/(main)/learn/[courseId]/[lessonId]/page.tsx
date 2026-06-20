"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useCourse, useProgress } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/authStore";
import { CheckCircle, PlayCircle, Menu, X, ArrowLeft, ChevronRight } from "lucide-react";
import { formatDuration } from "@/lib/utils";

export default function LessonPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.courseId as string;
  const lessonId = params.lessonId as string;
  const { data: course, isLoading } = useCourse(courseId);
  const { data: progressData } = useProgress(courseId);
  const { user } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const allLessons = course?.sections?.flatMap((s: any) => s.lessons || []) || [];
  const currentLesson = allLessons.find((l: any) => l.id === lessonId);
  const currentIndex = allLessons.findIndex((l: any) => l.id === lessonId);
  const nextLesson = allLessons[currentIndex + 1];

  const completedLessons = new Set(
    (progressData || []).filter((p: any) => p.completed).map((p: any) => p.lessonId)
  );

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  if (!currentLesson) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-xl font-bold">Lesson not found</h1>
          <Link href={`/courses/${course?.slug}`} className="mt-4 inline-block text-primary hover:underline">Back to course</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      {/* Top Bar */}
      <header className="flex items-center justify-between border-b bg-background px-4 py-2">
        <div className="flex items-center gap-3">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="rounded-lg p-1 hover:bg-accent">
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link href={`/courses/${course?.slug}`} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> {course?.title}
          </Link>
        </div>
        <p className="text-sm font-medium">{currentLesson?.title}</p>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Video Area */}
        <div className="flex flex-1 flex-col overflow-y-auto">
          <div className="aspect-video bg-black">
            {currentLesson?.videoUrl ? (
              <video
                key={currentLesson.id}
                className="h-full w-full"
                src={currentLesson.videoUrl}
                controls
                autoPlay
              />
            ) : (
              <div className="flex h-full items-center justify-center text-white/50">
                <PlayCircle className="h-16 w-16" />
              </div>
            )}
          </div>
          <div className="p-6">
            <h1 className="text-xl font-bold">{currentLesson?.title}</h1>
            <p className="mt-2 text-muted-foreground">{currentLesson?.description || "No description available."}</p>
            <div className="mt-6 flex items-center gap-4">
              {nextLesson && (
                <button
                  onClick={() => router.push(`/learn/${courseId}/${nextLesson.id}`)}
                  className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  Next Lesson <ChevronRight className="h-4 w-4" />
                </button>
              )}
              {!nextLesson && (
                <Link
                  href={`/courses/${course?.slug}`}
                  className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  Course Complete! <CheckCircle className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        {sidebarOpen && (
          <div className="w-80 border-l bg-background overflow-y-auto">
            <div className="p-4">
              <h2 className="font-bold">Course Content</h2>
              <p className="text-xs text-muted-foreground">
                {completedLessons.size} / {allLessons.length} completed
              </p>
            </div>
            <div className="space-y-1 px-2 pb-4">
              {course?.sections?.map((section: any) => (
                <div key={section.id}>
                  <p className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase">
                    {section.title}
                  </p>
                  {section.lessons?.map((lesson: any) => {
                    const isActive = lesson.id === lessonId;
                    const isCompleted = completedLessons.has(lesson.id);
                    return (
                      <button
                        key={lesson.id}
                        onClick={() => router.push(`/learn/${courseId}/${lesson.id}`)}
                        className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${
                          isActive ? "bg-accent font-medium" : "hover:bg-accent/50"
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle className="h-4 w-4 shrink-0 text-green-500" />
                        ) : isActive ? (
                          <PlayCircle className="h-4 w-4 shrink-0 text-primary" />
                        ) : (
                          <PlayCircle className="h-4 w-4 shrink-0 text-muted-foreground" />
                        )}
                        <span className="flex-1 truncate">{lesson.title}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">{formatDuration(lesson.duration)}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
