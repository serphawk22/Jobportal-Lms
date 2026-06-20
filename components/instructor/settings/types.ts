export type InstructorSettingsTab =
  | "profile"
  | "instructor"
  | "account"
  | "security"
  | "notifications"
  | "payout"
  | "teaching"
  | "appearance"
  | "integrations"
  | "privacy";

export interface ProfileData {
  name: string;
  email: string;
  avatar: string | null;
  bio: string | null;
  phone: string | null;
  username: string | null;
  timezone: string | null;
  country: string | null;
}

export interface InstructorDetailsData {
  title: string;
  experience: number;
  skills: string[];
  expertise: string[];
  linkedin: string;
  github: string;
  website: string;
  portfolio: string;
}

export interface NotificationSettings {
  newEnrollments: boolean;
  courseReviews: boolean;
  coursePurchases: boolean;
  announcements: boolean;
  marketingEmails: boolean;
  platformUpdates: boolean;
}

export interface TeachingPreferences {
  defaultVisibility: "PUBLISHED" | "DRAFT";
  autoPublishLessons: boolean;
  studentMessaging: "all" | "enrolled" | "none";
  courseDiscussions: boolean;
}

export interface PrivacySettings {
  publicProfile: boolean;
  displayRevenue: boolean;
  displayStudentCount: boolean;
  showSocialLinks: boolean;
}

export interface Integration {
  id: string;
  name: string;
  description: string;
  icon: string;
  connected: boolean;
  connectedEmail?: string;
}

export interface PayoutData {
  bankAccountName: string;
  accountNumber: string;
  ifscCode: string;
  upiId: string;
  paypalEmail: string;
}

export interface EarningsData {
  totalEarnings: number;
  availableBalance: number;
  pendingWithdrawals: number;
}
