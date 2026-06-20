"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Settings2,
  Globe,
  Upload,
  MessageSquare,
  MessageCircle,
  RefreshCw,
  Loader2,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TeachingPreferences } from "../types";

export function TeachingPreferencesSection() {
  const [prefs, setPrefs] = useState<TeachingPreferences>({
    defaultVisibility: "PUBLISHED",
    autoPublishLessons: false,
    studentMessaging: "enrolled",
    courseDiscussions: true,
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/instructor/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.teaching) setPrefs(data.teaching);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const update = <K extends keyof TeachingPreferences>(
    key: K,
    value: TeachingPreferences[K]
  ) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/instructor/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teaching: prefs }),
      });
      if (!res.ok) throw new Error("Failed to save");
      toast.success("Teaching preferences saved");
    } catch {
      toast.error("Failed to save teaching preferences");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Settings2 className="h-5 w-5 text-primary" />
          Teaching Preferences
        </CardTitle>
        <CardDescription>
          Configure your default course settings and teaching workflow
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Default Course Visibility */}
        <div className="flex items-start justify-between rounded-xl border p-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-lg bg-primary/10 p-2">
              <Globe className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">Default Course Visibility</p>
              <p className="text-xs text-muted-foreground">
                Set the default visibility for new courses you create
              </p>
            </div>
          </div>
          <div className="w-40">
            <Select
              value={prefs.defaultVisibility}
              onValueChange={(v: "PUBLISHED" | "DRAFT") =>
                update("defaultVisibility", v)
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PUBLISHED">Published</SelectItem>
                <SelectItem value="DRAFT">Draft</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Auto Publish Lessons */}
        <div className="flex items-center justify-between rounded-xl border p-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-lg bg-primary/10 p-2">
              <Upload className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">Auto Publish Lessons</p>
              <p className="text-xs text-muted-foreground">
                Automatically publish lessons when they are uploaded
              </p>
            </div>
          </div>
          <Switch
            checked={prefs.autoPublishLessons}
            onCheckedChange={(v) => update("autoPublishLessons", v)}
          />
        </div>

        {/* Student Messaging */}
        <div className="flex items-start justify-between rounded-xl border p-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-lg bg-primary/10 p-2">
              <MessageSquare className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">Student Messaging</p>
              <p className="text-xs text-muted-foreground">
                Control who can message you directly
              </p>
            </div>
          </div>
          <div className="w-40">
            <Select
              value={prefs.studentMessaging}
              onValueChange={(v: "all" | "enrolled" | "none") =>
                update("studentMessaging", v)
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Students</SelectItem>
                <SelectItem value="enrolled">Enrolled Only</SelectItem>
                <SelectItem value="none">No One</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Course Discussions */}
        <div className="flex items-center justify-between rounded-xl border p-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-lg bg-primary/10 p-2">
              <MessageCircle className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">Course Discussions</p>
              <p className="text-xs text-muted-foreground">
                Enable discussion forums for your courses
              </p>
            </div>
          </div>
          <Switch
            checked={prefs.courseDiscussions}
            onCheckedChange={(v) => update("courseDiscussions", v)}
          />
        </div>

        <Separator />

        <motion.div whileTap={{ scale: 0.98 }}>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            {saving ? "Saving..." : "Save Preferences"}
          </Button>
        </motion.div>
      </CardContent>
    </Card>
  );
}
