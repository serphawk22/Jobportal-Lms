"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { LiveRoom } from "@/components/live-classes/LiveRoom";
import { AlertCircle, Loader } from "lucide-react";
import { liveSessionsManager } from "@/lib/zego-config";

interface LiveSessionPageProps {
  params: Promise<{ roomId: string }>;
}

export default function LiveSessionPage({ params }: LiveSessionPageProps) {
  const { roomId } = use(params);
  const { user } = useAuthStore();
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }

    // Get session details from localStorage
    const liveSession = liveSessionsManager.getSessionByRoomId(roomId);
    
    if (!liveSession) {
      setError("Live session not found. The session may have ended.");
      return;
    }

    setSession(liveSession);
    setIsReady(true);
  }, [user, roomId, router]);

  const handleClose = () => {
    router.back();
  };

  if (error) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
        <div className="rounded-lg bg-white p-8 text-center max-w-md">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h2 className="text-xl font-bold mb-2">Session Error</h2>
          <p className="text-sm text-gray-600 mb-6">{error}</p>
          <button
            onClick={handleClose}
            className="inline-flex items-center gap-2 rounded-lg bg-gray-900 hover:bg-gray-800 px-4 py-2 text-sm font-semibold text-white transition-all"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!isReady || !user || !session) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
        <div className="text-center">
          <Loader className="mx-auto h-12 w-12 text-blue-500 animate-spin mb-4" />
          <p className="text-white font-semibold">Connecting to live session...</p>
          <p className="text-sm text-gray-400 mt-2">Class: {session?.title || "Loading..."}</p>
        </div>
      </div>
    );
  }

  const userRole = user.role === "INSTRUCTOR" ? "instructor" : "student";

  return (
    <LiveRoom
      roomId={roomId}
      userName={user.name || "User"}
      userId={user.id || "student"}
      userRole={userRole}
      onClose={handleClose}
    />
  );
}
