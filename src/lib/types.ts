export type UserRole = "super_admin" | "merchant";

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
  rewardTitle: string;
  stampsRequired: number;
  activePasses: number;
  totalStamps: number;
  status: "active" | "paused" | "pilot";
  createdAt: string;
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
