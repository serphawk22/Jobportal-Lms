"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { LiveRoom } from "@/components/live-classes/LiveRoom";
import { useAuthStore } from "@/store/authStore";

export default function StudentLiveSessionPage({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = use(params);
  const { user } = useAuthStore();
  const [isInSession, setIsInSession] = useState(true);
  const router = useRouter();

  const handleClose = () => {
    setIsInSession(false);
    router.back();
  };

  return (
    <>
      {isInSession && (
        <LiveRoom
          roomId={roomId}
          userName={user?.name || "Student"}
          userId={user?.id || "student"}
          userRole={(user?.role || "STUDENT").toLowerCase().includes("instructor") ? "instructor" : "student"}
          onClose={handleClose}
        />
      )}
    </>
  );
}
