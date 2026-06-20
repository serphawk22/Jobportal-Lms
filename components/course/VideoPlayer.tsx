"use client";

import { useSession } from "next-auth/react";

interface VideoPlayerProps {
  videoUrl: string;
  lessonId: string;
  courseId: string;
  onComplete?: () => void;
}

export function VideoPlayer({ videoUrl, lessonId, courseId }: VideoPlayerProps) {
  const { data: session } = useSession();

  const handleVideoEnd = async () => {
    if (!session?.user) return;

    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId,
          courseId,
          completed: true,
        }),
      });
    } catch {
      // silently fail
    }
  };

  return (
    <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
      <video
        className="h-full w-full"
        controls
        src={videoUrl}
        onEnded={handleVideoEnd}
        controlsList="nodownload"
      />
    </div>
  );
}
