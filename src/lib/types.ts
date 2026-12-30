export type UserRole = "super_admin" | "merchant";
export type PlanTier = "free" | "starter" | "growth" | "pro";
export type CardMechanic = "stamp" | "points" | "coupon" | "prepaid";

export interface GeopushLocation {
  id: string;
  label: string;
  address: string;
  message: string;
}

export interface StaffMember {
  id: string;
  name: string;
  pin: string;
  role: "owner" | "manager" | "staff";
  stampsToday: number;
}

export interface BusinessAutomations {
  quietHoursBonus: boolean;
  birthdayReward: boolean;
  referralEnabled: boolean;
  prestonSharedCard: boolean;
  googleReviewUrl: string;
}

export interface FeatureOverrides {
  pointsAndCoupons?: boolean;
  prepaidCards?: boolean;
  winBackAndUplift?: boolean;
  geopush?: boolean;
  sharedCard?: boolean;
  accountantCsv?: boolean;
  posAndApi?: boolean;
}

export interface CampaignLog {
  id: string;
  sentAt: string;
  targetCount: number;
  holdoutCount: number;
  message: string;
  returnedMessagedPct: number;
  returnedHoldoutPct: number;
}

export interface Business {
  id: string;
  name: string;
  slug: string;
  category: string;
  brandColor: string;
  accentColor: string;
  logoEmoji: string;
  logoUrl?: string;
  photoUrl?: string;
  country?: string;
  designId?: string;
  launchTimeline?: string;
  ownerRole?: "owner" | "manager";
  ownerName?: string;
  ownerEmail?: string;
  ownerMobile?: string;
  onboardingStep?: number; // 1..6 (6 + onboardingCompleted=true means complete)
  onboardingCompleted?: boolean;
  rewardTitle: string;
  stampsRequired: number;
  activePasses: number;
  totalStamps: number;
  status: "active" | "paused" | "pilot";
  createdAt: string;
  // Plan & Entitlements
  plan: PlanTier;
  founderRateLocked?: boolean;
  cardType?: CardMechanic;
  messagesUsed?: number;
  featureOverrides?: FeatureOverrides;
  automations?: BusinessAutomations;
  geopushLocations?: GeopushLocation[];
  staffMembers?: StaffMember[];
  campaigns?: CampaignLog[];
  locations?: string[];
  posConnected?: string[];
  webhookUrl?: string;
  apiKey?: string;
}

export interface InviteCode {
  id: string;
  code: string;
  businessId: string | null;
  note: string;
  maxUses: number;
  usesCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface Customer {
  id: string;
  businessId: string;
  name: string;
  contact: string;
  stamps: number;
  totalVisits: number;
  rewardsRedeemed: number;
  walletType: "apple" | "google";
  lastVisitDaysAgo: number;
}

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  businessId: string | null;
}

export interface StamplyState {
  businesses: Business[];
  inviteCodes: InviteCode[];
  customers: Customer[];
  session: SessionUser | null;
}
