"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Play, Plus, Clock, Users, X, AlertCircle } from "lucide-react";
import { liveSessionsManager, LiveSession } from "@/lib/zego-config";

interface InstructorLiveClassesClientProps {
  userId: string;
  userName: string;
}

export function InstructorLiveClassesClient({ userId, userName }: InstructorLiveClassesClientProps) {
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = () => {
    try {
      const instructorSessions = liveSessionsManager.getInstructorSessions(userId);
      setSessions(instructorSessions);
    } catch (err) {
      console.error("Error loading sessions:", err);
      setError("Failed to load sessions");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setError("Please enter a class title");
      return;
    }

    try {
      const newSession = liveSessionsManager.createSession(
        formData.title,
        formData.description,
        userId,
        userName
      );

      setSessions([...sessions, newSession]);
      setFormData({ title: "", description: "" });
      setShowCreateForm(false);
      setError(null);
    } catch (err) {
      setError("Failed to create class");
      console.error(err);
    }
  };

  const handleStartClass = (roomId: string) => {
    // Update session status to "live"
    liveSessionsManager.updateSession(roomId, { status: "live" });
    loadSessions();
  };

  const handleEndClass = (roomId: string) => {
    // Update session status to "ended"
    liveSessionsManager.updateSession(roomId, {
      status: "ended",
      endTime: new Date().toISOString(),
    });
    loadSessions();
  };

  const liveClasses = sessions.filter((s) => s.status === "live");
  const upcomingClasses = sessions.filter((s) => s.status === "upcoming");
  const endedClasses = sessions.filter((s) => s.status === "ended");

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
      <div className="border-b bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-50 dark:from-purple-950/40 dark:via-indigo-950/40 dark:to-purple-950/40">
        <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-14">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
                Live Class Management
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground mt-2">
                Host and manage your live teaching sessions
              </p>
            </div>
            <button
              onClick={() => setShowCreateForm(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white px-5 sm:px-6 py-3 text-sm sm:text-base font-semibold transition-all duration-200 shadow-lg hover:shadow-xl w-fit"
            >
              <Plus className="h-5 w-5" />
              Start Live Class
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-14 space-y-8 sm:space-y-10 lg:space-y-12">

        {/* Error Message */}
        {error && (
          <div className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 p-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
              <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
              <button
                onClick={() => setError(null)}
                className="ml-auto text-red-500 hover:text-red-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Create Form Modal */}
        {showCreateForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Create Live Class</h2>
                <button
                  onClick={() => {
                    setShowCreateForm(false);
                    setFormData({ title: "", description: "" });
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={handleCreateClass} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Class Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., React Advanced Patterns"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Tell students what this class is about..."
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateForm(false);
                      setFormData({ title: "", description: "" });
                    }}
                    className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-slate-700 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-medium transition"
                  >
                    Create Class
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Active Sessions */}
        {liveClasses.length > 0 && (
          <section className="space-y-4 sm:space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight flex items-center gap-2">
                <div className="flex items-center gap-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-3 py-1 rounded-full">
                  <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
                  <span className="text-sm font-semibold">BROADCASTING</span>
                </div>
              </h2>
              <p className="text-sm text-muted-foreground mt-1">Classes currently being taught</p>
            </div>

            <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
              {liveClasses.map((session) => (
                <Link
                  key={session.id}
                  href={`/live/session/${session.roomId}`}
                  className="rounded-xl border-2 border-red-200 dark:border-red-800/50 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950/20 dark:to-orange-950/20 overflow-hidden shadow-lg flex flex-col h-full group hover:shadow-xl transition-all"
                >
                  {/* Live Indicator */}
                  <div className="relative h-40 sm:h-48 bg-gradient-to-br from-red-200 via-orange-200 to-red-200 dark:from-red-900/30 dark:via-orange-900/30 dark:to-red-900/30 flex items-center justify-center text-6xl">
                    🎓
                    <div className="absolute top-3 right-3 flex items-center gap-1 bg-red-600 text-white px-2 py-1 rounded-full animate-pulse">
                      <div className="w-2 h-2 bg-red-200 rounded-full animate-pulse" />
                      <span className="text-xs font-bold">LIVE</span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 flex flex-col p-5 sm:p-6 space-y-4">
                    <div>
                      <h3 className="font-bold text-base sm:text-lg line-clamp-2">
                        {session.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1 font-mono">
                        Room: {session.roomId}
                      </p>
                    </div>

                    {session.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {session.description}
                      </p>
                    )}

                    {/* Stats */}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span className="font-medium">{session.participants} student{session.participants !== 1 ? 's' : ''} in class</span>
                    </div>

                    {/* Controls */}
                    <div className="flex gap-3 pt-4 border-t border-red-200 dark:border-red-900/30">
                      <button className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-red-500 hover:bg-red-600 text-white py-2.5 text-sm font-semibold transition-all">
                        <Play className="h-4 w-4" />
                        Resume
                      </button>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          handleEndClass(session.roomId);
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 py-2.5 text-sm font-semibold transition-all"
                      >
                        End Session
                      </button>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Scheduled Sessions */}
        {upcomingClasses.length > 0 && (
          <section className="space-y-4 sm:space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight">Scheduled Classes</h2>
              <p className="text-sm text-muted-foreground mt-1">Upcoming sessions ready to start</p>
            </div>

            <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
              {upcomingClasses.map((session) => {
                const startDate = new Date(session.startTime);
                const now = new Date();
                const diff = startDate.getTime() - now.getTime();
                const hours = Math.floor(diff / (1000 * 60 * 60));
                const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

                return (
                  <div
                    key={session.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden hover:shadow-lg transition-all flex flex-col h-full"
                  >
                    {/* Thumbnail */}
                    <div className="relative h-40 sm:h-48 bg-gradient-to-br from-purple-100 to-indigo-100 dark:from-purple-900/30 dark:to-indigo-900/30 flex items-center justify-center text-6xl">
                      🎓
                      <div className="absolute top-3 right-3 bg-purple-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                        SCHEDULED
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 flex flex-col p-5 sm:p-6 space-y-4">
                      <div>
                        <h3 className="font-bold text-base sm:text-lg line-clamp-2">
                          {session.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-1 font-mono">
                          Room: {session.roomId}
                        </p>
                      </div>

                      {session.description && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                          {session.description}
                        </p>
                      )}

                      {/* Time Until */}
                      <div className="flex items-center gap-2 text-sm bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300 px-3 py-2 rounded-lg w-fit">
                        <Clock className="h-4 w-4" />
                        <span className="font-medium">
                          {hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`} remaining
                        </span>
                      </div>

                      {/* Controls */}
                      <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                        <button
                          onClick={() => handleStartClass(session.roomId)}
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white py-2.5 text-sm font-semibold transition-all"
                        >
                          <Play className="h-4 w-4" />
                          Start Now
                        </button>
                        <button className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 py-2.5 text-sm font-semibold transition-all">
                          Edit
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Ended Sessions */}
        {endedClasses.length > 0 && (
          <section className="space-y-4 sm:space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight">Completed Classes</h2>
              <p className="text-sm text-muted-foreground mt-1">Past live sessions</p>
            </div>

            <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
              {endedClasses.map((session) => (
                <div
                  key={session.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden opacity-75"
                >
                  <div className="relative h-40 sm:h-48 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center text-6xl">
                    🎓
                    <div className="absolute top-3 right-3 bg-gray-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                      ENDED
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-4">
                    <div>
                      <h3 className="font-bold text-base sm:text-lg line-clamp-2">
                        {session.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1 font-mono">
                        Room: {session.roomId}
                      </p>
                    </div>
                    <p className="text-xs text-gray-500">
                      Ended at {new Date(session.endTime || "").toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Empty State */}
        {sessions.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 sm:py-24">
            <div className="rounded-full bg-gray-100 dark:bg-gray-800 p-6 sm:p-8 mb-6">
              <Plus className="h-12 w-12 sm:h-16 sm:w-16 text-gray-400 dark:text-gray-500" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-2 text-center">No live classes yet</h2>
            <p className="text-sm sm:text-base text-muted-foreground text-center max-w-md mb-8">
              Start your first live class and connect with your students in real-time
            </p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 px-5 sm:px-6 py-3 text-sm sm:text-base font-semibold text-white transition-all shadow-lg"
            >
              <Plus className="h-4 w-4" />
              Create Your First Class
            </button>
          </div>
        )}
      </div>
    </>
  );
}
