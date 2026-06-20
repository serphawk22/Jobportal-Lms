"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { io, Socket } from "socket.io-client";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "http://localhost:3001";

export function useWebSocket() {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const token = document.cookie
      .split("; ")
      .find((c) => c.startsWith("next-auth.session-token"))
      ?.split("=")[1];

    const socket = io(`${WS_URL}/notifications`, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, []);

  const on = useCallback((event: string, handler: (...args: any[]) => void) => {
    socketRef.current?.on(event, handler);
    return () => {
      socketRef.current?.off(event, handler);
    };
  }, []);

  const emit = useCallback((event: string, data?: any) => {
    socketRef.current?.emit(event, data);
  }, []);

  const subscribeCourse = useCallback((courseId: string) => {
    socketRef.current?.emit("subscribe:course", courseId);
  }, []);

  const unsubscribeCourse = useCallback((courseId: string) => {
    socketRef.current?.emit("unsubscribe:course", courseId);
  }, []);

  return { connected, on, emit, subscribeCourse, unsubscribeCourse, socket: socketRef.current };
}
