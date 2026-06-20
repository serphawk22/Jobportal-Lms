"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Bell,
  Mail,
  BookOpen,
  FileText,
  Megaphone,
  Award,
  MessageSquare,
  Rocket,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

interface NotificationItem {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
  defaultChecked?: boolean;
}

const notificationGroups: { title: string; items: NotificationItem[] }[] = [
  {
    title: "Email Notifications",
    items: [
      {
        id: "email_all",
        label: "Email Notifications",
        description: "Receive email notifications for account activity",
        icon: Mail,
        defaultChecked: true,
      },
    ],
  },
  {
    title: "Course Updates",
    items: [
      {
        id: "course_updates",
        label: "Course Updates",
        description: "Get notified when courses you're enrolled in are updated",
        icon: BookOpen,
        defaultChecked: true,
      },
      {
        id: "new_lessons",
        label: "New Lessons",
        description: "Notifications when new lessons are added to your courses",
        icon: FileText,
        defaultChecked: true,
      },
    ],
  },
  {
    title: "Promotions & Community",
    items: [
      {
        id: "promotional",
        label: "Promotional Emails",
        description: "Receive promotional offers and discounts",
        icon: Megaphone,
        defaultChecked: false,
      },
      {
        id: "certificates",
        label: "Certificate Notifications",
        description: "Get notified when you earn a new certificate",
        icon: Award,
        defaultChecked: true,
      },
      {
        id: "community",
        label: "Community Messages",
        description: "Messages from instructors and community discussions",
        icon: MessageSquare,
        defaultChecked: true,
      },
    ],
  },
];

export function NotificationSection() {
  const [settings, setSettings] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    notificationGroups.forEach((group) =>
      group.items.forEach((item) => {
        initial[item.id] = item.defaultChecked ?? false;
      })
    );
    return initial;
  });

  const toggle = (id: string) => {
    setSettings((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Bell className="h-5 w-5 text-primary" />
          Notification Settings
        </CardTitle>
        <CardDescription>Choose what notifications you receive</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {notificationGroups.map((group, groupIdx) => (
          <div key={group.title}>
            {groupIdx > 0 && <Separator className="mb-6" />}
            <div className="space-y-4">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isChecked = settings[item.id];
                return (
                  <motion.div
                    key={item.id}
                    layout
                    className="flex items-center justify-between rounded-xl border p-4 transition-colors hover:bg-accent/30"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 rounded-lg bg-primary/10 p-2">
                        <Icon className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{item.label}</p>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                    <Switch
                      checked={isChecked}
                      onCheckedChange={() => toggle(item.id)}
                    />
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
