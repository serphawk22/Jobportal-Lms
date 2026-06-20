"use client";

import Link from "next/link";
import { Clock, Users, Play } from "lucide-react";

interface LiveSessionCardProps {
  room: {
    id: string;
    name: string;
    instructor: string;
    instructorImage: string;
    startTime: Date;
    status: "live" | "upcoming";
    participants: number;
    courseId: number;
  };
  userRole: "student" | "instructor";
  onJoin?: () => void;
}

export function LiveSessionCard({ room, userRole, onJoin }: LiveSessionCardProps) {
  const isLive = room.status === "live";
  const timeUntil = Math.max(0, Math.floor((room.startTime.getTime() - Date.now()) / 60000));
  const hours = Math.floor(timeUntil / 60);
  const minutes = timeUntil % 60;

  return (
    <Link
      href={`${userRole === "student" ? "/student" : "/instructor"}/live-classes/${room.id}`}
      className="group rounded-xl border bg-white dark:bg-slate-800 overflow-hidden hover:shadow-lg hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-300 flex flex-col h-full"
    >
      {/* Thumbnail */}
      <div
        className={`relative h-40 sm:h-48 flex items-center justify-center text-6xl ${
          isLive
            ? "bg-gradient-to-br from-red-200 via-orange-200 to-red-200 dark:from-red-900/30 dark:via-orange-900/30 dark:to-red-900/30"
            : "bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30"
        }`}
      >
        {room.instructorImage}

        {/* Status Badge */}
        <div
          className={`absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${
            isLive
              ? "bg-red-600 text-white animate-pulse"
              : "bg-blue-500 text-white"
          }`}
        >
          {isLive && <div className="w-2 h-2 bg-red-200 rounded-full animate-pulse" />}
          <span>{isLive ? "LIVE" : "UPCOMING"}</span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="font-bold text-base sm:text-lg line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
            {room.name}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">by {room.instructor}</p>
        </div>

        {/* Stats */}
        {isLive ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            <span className="font-medium">{room.participants} watching</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 px-3 py-2 rounded-lg w-fit">
            <Clock className="h-4 w-4" />
            <span className="font-medium">
              {hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`} to start
            </span>
          </div>
        )}

        {/* Action Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            onJoin?.();
          }}
          className={`w-full inline-flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold transition-all duration-200 mt-auto ${
            isLive
              ? "bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white"
              : "border border-blue-500 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30"
          }`}
        >
          {isLive ? (
            <>
              <Play className="h-4 w-4" />
              Join Now
            </>
          ) : (
            <>
              <Clock className="h-4 w-4" />
              Notify Me
            </>
          )}
        </button>
      </div>
    </Link>
  );
}
