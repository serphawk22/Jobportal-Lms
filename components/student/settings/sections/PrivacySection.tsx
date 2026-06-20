"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Lock,
  Eye,
  EyeOff,
  Award,
  TrendingUp,
  Download,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function PrivacySection() {
  const [publicProfile, setPublicProfile] = useState(true);
  const [showCertificates, setShowCertificates] = useState(true);
  const [showProgress, setShowProgress] = useState(false);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Lock className="h-5 w-5 text-primary" />
          Privacy Settings
        </CardTitle>
        <CardDescription>Control your privacy and data preferences</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <motion.div layout className="flex items-center justify-between rounded-xl border p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-lg bg-primary/10 p-2">
                {publicProfile ? <Eye className="h-4 w-4 text-primary" /> : <EyeOff className="h-4 w-4 text-primary" />}
              </div>
              <div>
                <p className="text-sm font-medium">Public Profile</p>
                <p className="text-xs text-muted-foreground">Allow other learners to see your profile</p>
              </div>
            </div>
            <Switch checked={publicProfile} onCheckedChange={setPublicProfile} />
          </motion.div>

          <motion.div layout className="flex items-center justify-between rounded-xl border p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-lg bg-primary/10 p-2">
                <Award className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Show Certificates Publicly</p>
                <p className="text-xs text-muted-foreground">Display your earned certificates on your profile</p>
              </div>
            </div>
            <Switch checked={showCertificates} onCheckedChange={setShowCertificates} />
          </motion.div>

          <motion.div layout className="flex items-center justify-between rounded-xl border p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-lg bg-primary/10 p-2">
                <TrendingUp className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Show Learning Progress</p>
                <p className="text-xs text-muted-foreground">Share your learning progress with others</p>
              </div>
            </div>
            <Switch checked={showProgress} onCheckedChange={setShowProgress} />
          </motion.div>
        </div>

        <Separator />

        <div className="grid gap-4 sm:grid-cols-2">
          <Button variant="outline" size="lg" className="h-auto gap-3 py-4">
            <Download className="h-5 w-5 shrink-0" />
            <div className="text-left">
              <p className="text-sm font-medium">Export My Data</p>
              <p className="text-xs text-muted-foreground">Download a copy of your data</p>
            </div>
          </Button>

          <Button
            variant="outline"
            size="lg"
            className="h-auto gap-3 border-destructive/30 py-4 text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="h-5 w-5 shrink-0" />
            <div className="text-left">
              <p className="text-sm font-medium">Delete Account</p>
              <p className="text-xs text-muted-foreground">Permanently delete your account</p>
            </div>
          </Button>
        </div>

        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
            <div>
              <p className="text-sm font-medium text-amber-600 dark:text-amber-400">Data Warning</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Deleting your account is irreversible. All your data, courses, and certificates will be permanently removed.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
