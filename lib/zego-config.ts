// ZegoCloud Configuration for Real-Time Live Classes

// Get these from your ZegoCloud dashboard: https://console.zegocloud.com
const ZEGO_APP_ID = parseInt(process.env.NEXT_PUBLIC_ZEGO_APP_ID || "0");
const ZEGO_SERVER_SECRET = process.env.ZEGO_SERVER_SECRET || "";

if (!process.env.NEXT_PUBLIC_ZEGO_APP_ID || !process.env.ZEGO_SERVER_SECRET) {
  console.warn(
    "⚠️ ZegoCloud credentials not configured. Live classes will not work. " +
    "Set NEXT_PUBLIC_ZEGO_APP_ID and ZEGO_SERVER_SECRET in environment variables."
  );
}

export const ZEGO_CONFIG = {
  appID: ZEGO_APP_ID,
  serverSecret: ZEGO_SERVER_SECRET,
};

/**
 * Session storage for managing live classes
 * Stores in localStorage: live_sessions
 */
export interface LiveSession {
  id: string;
  roomId: string;
  title: string;
  description?: string;
  instructor: {
    id: string;
    name: string;
  };
  status: "upcoming" | "live" | "ended";
  startTime: string; // ISO timestamp
  endTime?: string; // ISO timestamp
  maxParticipants?: number;
  participants: number;
  createdAt: string;
}

export const liveSessionsManager = {
  /**
   * Create and store a new live session
   */
  createSession(
    title: string,
    description: string,
    instructorId: string,
    instructorName: string
  ): LiveSession {
    const roomId = `room_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const session: LiveSession = {
      id: `session_${Date.now()}`,
      roomId,
      title,
      description,
      instructor: {
        id: instructorId,
        name: instructorName,
      },
      status: "upcoming",
      startTime: new Date().toISOString(),
      participants: 0,
      createdAt: new Date().toISOString(),
    };

    const sessions = this.getAllSessions();
    sessions.push(session);
    this.saveSessions(sessions);

    return session;
  },

  /**
   * Get all live sessions across all instructors
   */
  getAllSessions(): LiveSession[] {
    if (typeof window === "undefined") return [];
    try {
      const data = localStorage.getItem("live_sessions");
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error reading live sessions:", error);
      return [];
    }
  },

  /**
   * Get sessions for a specific instructor
   */
  getInstructorSessions(instructorId: string): LiveSession[] {
    return this.getAllSessions().filter(
      (session) => session.instructor.id === instructorId
    );
  },

  /**
   * Get a specific session by room ID
   */
  getSessionByRoomId(roomId: string): LiveSession | undefined {
    return this.getAllSessions().find((session) => session.roomId === roomId);
  },

  /**
   * Update session status (live, ended, etc.)
   */
  updateSession(roomId: string, updates: Partial<LiveSession>): LiveSession | null {
    const sessions = this.getAllSessions();
    const sessionIndex = sessions.findIndex((s) => s.roomId === roomId);

    if (sessionIndex === -1) return null;

    sessions[sessionIndex] = {
      ...sessions[sessionIndex],
      ...updates,
    };

    this.saveSessions(sessions);
    return sessions[sessionIndex];
  },

  /**
   * Delete a session
   */
  deleteSession(roomId: string): void {
    const sessions = this.getAllSessions().filter(
      (session) => session.roomId !== roomId
    );
    this.saveSessions(sessions);
  },

  /**
   * Save all sessions to localStorage
   */
  saveSessions(sessions: LiveSession[]): void {
    if (typeof window !== "undefined") {
      localStorage.setItem("live_sessions", JSON.stringify(sessions));
    }
  },

  /**
   * Get active (live) sessions only
   */
  getActiveSessions(): LiveSession[] {
    return this.getAllSessions().filter((session) => session.status === "live");
  },

  /**
   * Get upcoming sessions
   */
  getUpcomingSessions(): LiveSession[] {
    return this.getAllSessions().filter((session) => session.status === "upcoming");
  },
};
