"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Settings } from "lucide-react";
import { SettingsSidebar, type SettingsTab } from "./SettingsSidebar";
import { ProfileSection } from "./sections/ProfileSection";
import { AccountSection } from "./sections/AccountSection";
import { SecuritySection } from "./sections/SecuritySection";
import { NotificationSection } from "./sections/NotificationSection";
import { PreferencesSection } from "./sections/PreferencesSection";
import { AppearanceSection } from "./sections/AppearanceSection";
import { BillingSection } from "./sections/BillingSection";
import { PrivacySection } from "./sections/PrivacySection";
import { ConnectedAccountsSection } from "./sections/ConnectedAccountsSection";

const sections: Record<SettingsTab, React.ReactNode> = {
  profile: <ProfileSection />,
  account: <AccountSection />,
  security: <SecuritySection />,
  notifications: <NotificationSection />,
  preferences: <PreferencesSection />,
  appearance: <AppearanceSection />,
  billing: <BillingSection />,
  privacy: <PrivacySection />,
  connected: <ConnectedAccountsSection />,
};

export function StudentSettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-primary/10 p-2.5">
          <Settings className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Settings</h1>
          <p className="text-sm text-muted-foreground">Manage your account settings and preferences</p>
        </div>
      </div>

      {/* Layout */}
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sidebar */}
        <div className="lg:w-64 shrink-0">
          <div className="lg:sticky lg:top-24">
            <SettingsSidebar activeTab={activeTab} onTabChange={setActiveTab} className="lg:border lg:rounded-2xl lg:p-2 lg:bg-card" />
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
