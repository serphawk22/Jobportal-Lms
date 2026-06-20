"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Settings } from "lucide-react";
import { InstructorSettingsSidebar } from "./InstructorSettingsSidebar";
import type { InstructorSettingsTab } from "./InstructorSettingsSidebar";
import { StatsCards } from "./sections/StatsCards";
import { ProfileSection } from "./sections/ProfileSection";
import { InstructorDetailsSection } from "./sections/InstructorDetailsSection";
import { AccountSection } from "./sections/AccountSection";
import { SecuritySection } from "./sections/SecuritySection";
import { NotificationSection } from "./sections/NotificationSection";
import { PayoutSection } from "./sections/PayoutSection";
import { TeachingPreferencesSection } from "./sections/TeachingPreferencesSection";
import { AppearanceSection } from "./sections/AppearanceSection";
import { PrivacySection } from "./sections/PrivacySection";

const sections: Record<InstructorSettingsTab, React.ReactNode> = {
  profile: <ProfileSection />,
  instructor: <InstructorDetailsSection />,
  account: <AccountSection />,
  security: <SecuritySection />,
  notifications: <NotificationSection />,
  payout: <PayoutSection />,
  teaching: <TeachingPreferencesSection />,
  appearance: <AppearanceSection />,
  privacy: <PrivacySection />,
};

export function InstructorSettingsClient() {
  const [activeTab, setActiveTab] = useState<InstructorSettingsTab>("profile");

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-primary/10 p-2.5">
          <Settings className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Manage your instructor account, preferences, and profile
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <StatsCards />

      {/* Layout */}
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sidebar */}
        <div className="lg:w-64 shrink-0">
          <div className="lg:sticky lg:top-24">
            <InstructorSettingsSidebar
              activeTab={activeTab}
              onTabChange={setActiveTab}
              className="lg:border lg:rounded-2xl lg:p-2 lg:bg-card"
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {sections[activeTab]}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
