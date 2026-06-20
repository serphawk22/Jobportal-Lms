import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

interface NotificationStore {
  notifications: Notification[];
  unreadCount: number;
  markAllAsRead: () => void;
  markAsRead: (id: string) => void;
  setNotifications: (notifications: Notification[]) => void;
}

const initialNotifications: Notification[] = [
  {
    id: "1",
    type: "NEW_LESSON",
    title: "New Lesson Added",
    message: '"Advanced Hooks" has been added to your enrolled course.',
    link: "/learn/course-1",
    isRead: false,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: "2",
    type: "QUIZ_GRADED",
    title: "Quiz Graded",
    message: "Your React Basics quiz has been graded. Score: 85%",
    link: "/quiz/result/1",
    isRead: false,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "3",
    type: "CERTIFICATE_EARNED",
    title: "Certificate Earned!",
    message: "Congratulations! You've earned a certificate for completing TypeScript Fundamentals.",
    link: "/certificates/1",
    isRead: false,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
];

export const useNotificationStore = create<NotificationStore>()(
  persist(
    (set, get) => ({
      notifications: initialNotifications,
      unreadCount: initialNotifications.filter((n) => !n.isRead).length,
      markAllAsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
          unreadCount: 0,
        })),
      markAsRead: (id: string) =>
        set((state) => {
          const notifications = state.notifications.map((n) =>
            n.id === id ? { ...n, isRead: true } : n
          );
          return {
            notifications,
            unreadCount: notifications.filter((n) => !n.isRead).length,
          };
        }),
      setNotifications: (notifications: Notification[]) =>
        set({
          notifications,
          unreadCount: notifications.filter((n) => !n.isRead).length,
        }),
    }),
    { name: "notification-storage" }
  )
);
