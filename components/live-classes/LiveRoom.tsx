"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader } from "lucide-react";
import { ZEGO_CONFIG } from "@/lib/zego-config";

interface LiveRoomProps {
  roomId: string;
  userName: string;
  userId: string;
  userRole: "student" | "instructor";
  onClose: () => void;
}

export function LiveRoom({
  roomId,
  userName,
  userId,
  userRole,
  onClose,
}: LiveRoomProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [zkInstance, setZkInstance] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const initializeZegoRoom = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Check if credentials are configured
        if (!ZEGO_CONFIG.appID || !ZEGO_CONFIG.serverSecret) {
          throw new Error(
            "ZegoCloud credentials not configured. Please set NEXT_PUBLIC_ZEGO_APP_ID and ZEGO_SERVER_SECRET environment variables."
          );
        }

        // Dynamically import ZegoUIKitPrebuilt
        const { ZegoUIKitPrebuilt } = await import("@zegocloud/zego-uikit-prebuilt");

        if (!containerRef.current) {
          throw new Error("Container element not found");
        }

        // Generate token for this user
        const token = ZegoUIKitPrebuilt.generateKitTokenForTest(
          ZEGO_CONFIG.appID,
          ZEGO_CONFIG.serverSecret,
          roomId,
          userId,
          userName
        );

        // Create ZegoUIKitPrebuilt instance
        const zk = ZegoUIKitPrebuilt.create(token);
        setZkInstance(zk);

        // Join the room
        zk.joinRoom({
          container: containerRef.current,
          scenario: {
            mode: ZegoUIKitPrebuilt.VideoConference,
          },
          // Microphone and camera settings
          turnOnMicrophoneWhenJoining: true,
          turnOnCameraWhenJoining: userRole === "instructor",
          showScreenSharingButton: true,
          showTextChat: true,
          showUserList: true,
          
          // For instructors, they should be host
          ...(userRole === "instructor" && {
            role: ZegoUIKitPrebuilt.Host,
          }),

          // Shared link for easy copying
          sharedLinks: [
            {
              name: "Copy Link",
              url: window.location.href,
            },
          ],

          // Handle user leaving
          onLeaveRoom: () => {
            onClose();
          },

          // onJoinRoom can be used for logging
          onJoinRoom: () => {
            console.log(`User ${userName} joined room ${roomId}`);
          },
        });

        setIsLoading(false);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to initialize live room";
        console.error("Live room initialization error:", errorMessage);
        setError(errorMessage);
        setIsLoading(false);
      }
    };

    initializeZegoRoom();

    // Cleanup
    return () => {
      if (zkInstance) {
        try {
          zkInstance.destroy();
        } catch (err) {
          console.error("Error destroying Zego instance:", err);
        }
      }
    };
  }, [roomId, userName, userId, userRole, onClose]);

  if (error) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
        <div className="rounded-lg bg-white p-8 text-center max-w-md">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h2 className="text-xl font-bold mb-2">Unable to Join Live Session</h2>
          <p className="text-sm text-gray-600 mb-6">{error}</p>
          <button
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-lg bg-gray-900 hover:bg-gray-800 px-4 py-2 text-sm font-semibold text-white transition-all"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
        <div className="text-center">
          <Loader className="mx-auto h-12 w-12 text-blue-500 animate-spin mb-4" />
          <p className="text-white font-semibold">Connecting to live session...</p>
          <p className="text-sm text-gray-400 mt-2">Room: {roomId}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {/* Zego Container */}
      <div
        ref={containerRef}
        className="w-full h-full"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
        }}
      />
    </div>
  );
}
