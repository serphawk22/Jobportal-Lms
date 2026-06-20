"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Play, Clock, Users, AlertCircle } from "lucide-react";
import { liveSessionsManager, LiveSession } from "@/lib/zego-config";

export function StudentLiveClassesClient() {
  const [liveClasses, setLiveClasses] = useState<LiveSession[]>([]);
  const [upcomingClasses, setUpcomingClasses] = useState<LiveSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    try {
      const allSessions = liveSessionsManager.getAllSessions();
      
      // Filter live and upcoming sessions
      const live = allSessions.filter((s) => s.status === "live");
      const upcoming = allSessions.filter((s) => s.status === "upcoming");
      
      setLiveClasses(live);
      setUpcomingClasses(upcoming);
    } catch (error) {
      console.error("Error loading sessions:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const formatTime = (startTime: string): string => {
    const now = new Date();
    const start = new Date(startTime);
    const diff = Math.max(0, start.getTime() - now.getTime());
    
    if (diff === 0) return "Starting now";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`;
    }
    return `${minutes}m remaining`;
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-14">
        <div className="animate-pulse space-y-6">
          <div className="h-12 w-48 rounded-lg bg-gray-200 dark:bg-gray-700" />
          <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-64 rounded-lg bg-gray-200 dark:bg-gray-700" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Header Section */}
      <div className="border-b bg-gradient-to-r from-red-50 via-orange-50 to-red-50 dark:from-red-950/40 dark:via-orange-950/40 dark:to-red-950/40">
        <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-14">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight flex items-center gap-3">
              <div className="flex items-center gap-2 bg-red-500 text-white px-3 py-1 rounded-full">
                <div className="w-2 h-2 bg-red-200 rounded-full animate-pulse" />
                <span className="text-sm font-semibold">LIVE</span>
              </div>
              Live Classes
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Join instructor-led live sessions and learn in real-time
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-14 space-y-8 sm:space-y-10 lg:space-y-12">

        {/* Live Now Section */}
        {liveClasses.length > 0 && (
          <section className="space-y-4 sm:space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight flex items-center gap-2">
                <div className="flex items-center gap-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-3 py-1 rounded-full">
                  <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
                  <span className="text-sm font-semibold">LIVE NOW</span>
                </div>
              </h2>
              <p className="text-sm text-muted-foreground mt-1">Join classes happening right now</p>
            </div>

            <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
              {liveClasses.map((session) => (
                <Link
                  key={session.id}
                  href={`/live/session/${session.roomId}`}
                  className="group rounded-xl border-2 border-red-200 dark:border-red-800/50 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950/20 dark:to-orange-950/20 overflow-hidden hover:shadow-xl hover:border-red-300 dark:hover:border-red-700 transition-all duration-300 flex flex-col h-full"
                >
                  {/* Live Indicator */}
                  <div className="relative h-40 sm:h-48 bg-gradient-to-br from-red-200 via-orange-200 to-red-200 dark:from-red-900/30 dark:via-orange-900/30 dark:to-red-900/30 flex items-center justify-center text-6xl group-hover:from-red-300 group-hover:via-orange-300 group-hover:to-red-300 transition">
                    🎓
                    <div className="absolute top-3 right-3 flex items-center gap-1 bg-red-600 text-white px-2 py-1 rounded-full animate-pulse">
                      <div className="w-2 h-2 bg-red-200 rounded-full animate-pulse" />
                      <span className="text-xs font-bold">LIVE</span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 flex flex-col p-5 sm:p-6 space-y-4">
                    <div>
                      <h3 className="font-bold text-base sm:text-lg line-clamp-2 group-hover:text-red-600 dark:group-hover:text-red-400 transition">
                        {session.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">by {session.instructor.name}</p>
                    </div>

                    {session.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {session.description}
                      </p>
                    )}

                    {/* Participants */}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span className="font-medium">{session.participants} student{session.participants !== 1 ? 's' : ''} in class</span>
                    </div>

                    {/* Join Button */}
                    <button className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white py-3 text-sm font-semibold transition-all duration-200 mt-auto">
                      <Play className="h-4 w-4" />
                      Join Now
                    </button>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Upcoming Classes Section */}
        {upcomingClasses.length > 0 && (
          <section className="space-y-4 sm:space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight">Upcoming Classes</h2>
              <p className="text-sm text-muted-foreground mt-1">Schedule upcoming sessions</p>
            </div>

            <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
              {upcomingClasses.map((session) => (
                <div
                  key={session.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden hover:shadow-lg hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-300 flex flex-col h-full"
                >
                  {/* Thumbnail */}
                  <div className="relative h-40 sm:h-48 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 flex items-center justify-center text-6xl">
                    🎓
                    <div className="absolute top-3 right-3 bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                      UPCOMING
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 flex flex-col p-5 sm:p-6 space-y-4">
                    <div>
                      <h3 className="font-bold text-base sm:text-lg line-clamp-2">
                        {session.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">by {session.instructor.name}</p>
                    </div>

                    {session.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {session.description}
                      </p>
                    )}

                    {/* Time Until */}
                    <div className="flex items-center gap-2 text-sm bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 px-3 py-2 rounded-lg w-fit">
                      <Clock className="h-4 w-4" />
                      <span className="font-medium">{formatTime(session.startTime)}</span>
                    </div>

                    {/* Notify Button */}
                    <button className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-blue-500 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 py-2.5 text-sm font-semibold transition-all duration-200 mt-auto">
                      <AlertCircle className="h-4 w-4" />
                      Notify Me
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Empty State */}
        {liveClasses.length === 0 && upcomingClasses.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 sm:py-24">
            <div className="rounded-full bg-gray-100 dark:bg-gray-800 p-6 sm:p-8 mb-6">
              <Play className="h-12 w-12 sm:h-16 sm:w-16 text-gray-400 dark:text-gray-500" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-2 text-center">No live classes right now</h2>
            <p className="text-sm sm:text-base text-muted-foreground text-center max-w-md mb-8">
              Check back soon for upcoming instructor-led live sessions. You'll be notified when classes start.
            </p>
            <Link
              href="/student/courses"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 px-5 sm:px-6 py-3 text-sm sm:text-base font-semibold text-white transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Browse Courses
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
