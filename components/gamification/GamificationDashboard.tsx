"use client";

import { useState, useEffect } from "react";
import { Zap, Flame, Award, Trophy, Medal, TrendingUp, Target } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface XpData { _sum: { amount: number } }
interface StreakData { currentCount: number; longestCount: number; lastActivityAt: string }
interface BadgeData {
  id: string;
  earnedAt: string;
  badge: { id: string; name: string; description: string; icon: string; tier: string; xpReward: number }
}
interface LeaderboardEntry {
  id: string;
  rank: number;
  score: number;
  user: { id: string; name: string; avatar: string | null; headline: string | null }
}

const TIER_COLORS: Record<string, string> = {
  BRONZE: "text-amber-600 bg-amber-100 dark:bg-amber-900/30",
  SILVER: "text-slate-500 bg-slate-100 dark:bg-slate-800/50",
  GOLD: "text-yellow-500 bg-yellow-100 dark:bg-yellow-900/30",
  PLATINUM: "text-cyan-500 bg-cyan-100 dark:bg-cyan-900/30",
};

export function GamificationDashboard() {
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState<StreakData | null>(null);
  const [badges, setBadges] = useState<BadgeData[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [xpData, streakData, badgesData, leaderboardData] = await Promise.all([
        api.get<number>("/gamification/xp"),
        api.get<StreakData>("/gamification/streak"),
        api.get<BadgeData[]>("/gamification/badges"),
        api.get<{ rank: number }>("/gamification/leaderboard/rank?period=WEEKLY"),
      ]);

      setXp(xpData);
      setStreak(streakData);

      // Check for new badges
      const checkResult = await api.post<string[]>("/gamification/badges/check");
      if (checkResult.length > 0) {
        const updated = await api.get<BadgeData[]>("/gamification/badges");
        setBadges(updated);
      } else {
        setBadges(badgesData);
      }

      const lb = await api.get<LeaderboardEntry[]>("/gamification/leaderboard?period=WEEKLY&limit=10");
      setLeaderboard(lb);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const nextLevelXp = 500;
  const level = Math.floor(xp / nextLevelXp) + 1;
  const levelProgress = (xp % nextLevelXp) / nextLevelXp;

  return (
    <div className="space-y-6">
      {/* XP & Streak Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-500/10">
              <Zap className="h-6 w-6 text-yellow-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total XP</p>
              <p className="text-2xl font-bold">{xp.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Level {level}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/10">
              <Flame className="h-6 w-6 text-orange-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Day Streak</p>
              <p className="text-2xl font-bold">{streak?.currentCount || 0}</p>
              <p className="text-xs text-muted-foreground">
                Best: {streak?.longestCount || 0} days
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/10">
              <Award className="h-6 w-6 text-purple-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Badges Earned</p>
              <p className="text-2xl font-bold">{badges.length}</p>
              <p className="text-xs text-muted-foreground">Keep going!</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10">
              <TrendingUp className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Weekly Rank</p>
              <p className="text-2xl font-bold">#{/* rank */0}</p>
              <p className="text-xs text-muted-foreground">Top learners</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Level Progress */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Level Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">
              Level {level} — {xp % nextLevelXp} / {nextLevelXp} XP
            </span>
            <span className="text-xs font-medium">{Math.round(levelProgress * 100)}%</span>
          </div>
          <Progress value={levelProgress * 100} className="h-2" />
        </CardContent>
      </Card>

      {/* Badges & Leaderboard */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Award className="h-5 w-5" /> Badges
            </CardTitle>
          </CardHeader>
          <CardContent>
            {badges.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Complete lessons and courses to earn badges!
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {badges.map((ub) => (
                  <div
                    key={ub.id}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-2xl border p-4 text-center",
                      TIER_COLORS[ub.badge.tier],
                    )}
                  >
                    <span className="text-2xl">{ub.badge.icon}</span>
                    <span className="text-xs font-semibold">{ub.badge.name}</span>
                    <span className="text-[10px] opacity-70">{ub.badge.tier}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Trophy className="h-5 w-5" /> Leaderboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="WEEKLY">
              <TabsList className="mb-4">
                <TabsTrigger value="WEEKLY">Weekly</TabsTrigger>
                <TabsTrigger value="MONTHLY">Monthly</TabsTrigger>
                <TabsTrigger value="ALL_TIME">All Time</TabsTrigger>
              </TabsList>
              <TabsContent value="WEEKLY">
                <LeaderboardList period="WEEKLY" />
              </TabsContent>
              <TabsContent value="MONTHLY">
                <LeaderboardList period="MONTHLY" />
              </TabsContent>
              <TabsContent value="ALL_TIME">
                <LeaderboardList period="ALL_TIME" />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function LeaderboardList({ period }: { period: string }) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    api
      .get<LeaderboardEntry[]>(`/gamification/leaderboard?period=${period}`)
      .then(setEntries)
      .catch(() => {});
  }, [period]);

  const rankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="h-5 w-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-slate-400" />;
    if (rank === 3) return <Medal className="h-5 w-5 text-amber-700" />;
    return <span className="w-5 text-center text-sm text-muted-foreground">{rank}</span>;
  };

  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">No entries yet</p>;
  }

  return (
    <div className="space-y-1">
      {entries.map((entry) => (
        <div
          key={entry.id}
          className="flex items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-accent/50"
        >
          {rankIcon(entry.rank)}
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-semibold">
            {entry.user.name?.[0] || "?"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium">{entry.user.name}</p>
          </div>
          <span className="text-sm font-semibold">{entry.score.toLocaleString()} XP</span>
        </div>
      ))}
    </div>
  );
}
