"use client";

import { useState } from "react";
import {
  Shield,
  Globe,
  Play,
  FastForward,
  Target,
  Calendar,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

const languages = [
  "English", "Spanish", "French", "German", "Italian",
  "Portuguese", "Japanese", "Korean", "Chinese", "Arabic",
  "Hindi", "Russian",
];

const playbackSpeeds = ["0.5x", "0.75x", "1x", "1.25x", "1.5x", "2x"];

export function PreferencesSection() {
  const [language, setLanguage] = useState("English");
  const [autoPlay, setAutoPlay] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState("1x");
  const [dailyGoal, setDailyGoal] = useState(30);
  const [weeklyGoal, setWeeklyGoal] = useState(180);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Shield className="h-5 w-5 text-primary" />
          Learning Preferences
        </CardTitle>
        <CardDescription>Customize your learning experience</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="language">
              <Globe className="mr-1 inline h-3 w-3" />
              Preferred Learning Language
            </Label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger id="language">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languages.map((lang) => (
                  <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="playbackSpeed">
              <FastForward className="mr-1 inline h-3 w-3" />
              Video Playback Speed
            </Label>
            <Select value={playbackSpeed} onValueChange={setPlaybackSpeed}>
              <SelectTrigger id="playbackSpeed">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {playbackSpeeds.map((speed) => (
                  <SelectItem key={speed} value={speed}>{speed}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border p-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-lg bg-primary/10 p-2">
              <Play className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">Auto-Play Videos</p>
              <p className="text-xs text-muted-foreground">Automatically play the next video in a course</p>
            </div>
          </div>
          <Switch checked={autoPlay} onCheckedChange={setAutoPlay} />
        </div>

        <Separator />

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="dailyGoal">
              <Target className="mr-1 inline h-3 w-3" />
              Daily Learning Goal (minutes)
            </Label>
            <div className="relative">
              <Input
                id="dailyGoal"
                type="number"
                value={dailyGoal}
                onChange={(e) => setDailyGoal(Number(e.target.value))}
                min={5}
                max={480}
              />
            </div>
            <p className="text-xs text-muted-foreground">Recommended: 30 min/day</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="weeklyGoal">
              <Calendar className="mr-1 inline h-3 w-3" />
              Weekly Learning Goal (minutes)
            </Label>
            <div className="relative">
              <Input
                id="weeklyGoal"
                type="number"
                value={weeklyGoal}
                onChange={(e) => setWeeklyGoal(Number(e.target.value))}
                min={30}
                max={1680}
              />
            </div>
            <p className="text-xs text-muted-foreground">Recommended: 180 min/week</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
