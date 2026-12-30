import { Business, PlanTier } from "./types";

export interface PlanEntitlements {
  tier: PlanTier;
  label: string;
  monthlyPrice: number;
  maxMembers: number | null; // null = unlimited
  maxStaff: number;
  maxMessagesPerMonth: number;
  maxLocations: number;
  maxGeopushPoints: number;
  pointsAndCoupons: boolean;
  prepaidCards: boolean;
  roiFullReport: boolean;
  googleReviewLink: boolean;
  winBackAndUplift: boolean;
  referralsAndBonuses: boolean;
  geopush: boolean;
  sharedCard: boolean;
  accountantCsv: boolean;
  posAndApi: boolean;
  poweredByFooter: boolean;
}

export const PLAN_LIMITS: Record<PlanTier, PlanEntitlements> = {
  free: {
    tier: "free",
    label: "Free (£0/mo)",
    monthlyPrice: 0,
    maxMembers: 100,
    maxStaff: 1,
    maxMessagesPerMonth: 50,
    maxLocations: 1,
    maxGeopushPoints: 0,
    pointsAndCoupons: false,
    prepaidCards: false,
    roiFullReport: false,
    googleReviewLink: false,
    winBackAndUplift: false,
    referralsAndBonuses: false,
    geopush: false,
    sharedCard: false,
    accountantCsv: false,
    posAndApi: false,
    poweredByFooter: true,
  },
  starter: {
    tier: "starter",
    label: "Starter (£15/mo)",
    monthlyPrice: 15,
    maxMembers: 500,
    maxStaff: 2,
    maxMessagesPerMonth: 200,
    maxLocations: 1,
    maxGeopushPoints: 0,
    pointsAndCoupons: true,
    prepaidCards: false,
    roiFullReport: true,
    googleReviewLink: true,
    winBackAndUplift: false,
    referralsAndBonuses: false,
    geopush: false,
    sharedCard: false,
    accountantCsv: false,
    posAndApi: false,
    poweredByFooter: false,
  },
  growth: {
    tier: "growth",
    label: "Growth (£29/mo)",
    monthlyPrice: 29,
    maxMembers: null,
    maxStaff: 5,
    maxMessagesPerMonth: 500,
    maxLocations: 1,
    maxGeopushPoints: 3,
    pointsAndCoupons: true,
    prepaidCards: false,
    roiFullReport: true,
    googleReviewLink: true,
    winBackAndUplift: true,
    referralsAndBonuses: true,
    geopush: true,
    sharedCard: true,
    accountantCsv: false,
    posAndApi: false,
    poweredByFooter: false,
  },
  pro: {
    tier: "pro",
    label: "Pro (£59/mo)",
    monthlyPrice: 59,
    maxMembers: null,
    maxStaff: 15,
    maxMessagesPerMonth: 1000,
    maxLocations: 3,
    maxGeopushPoints: 10,
    pointsAndCoupons: true,
    prepaidCards: true,
    roiFullReport: true,
    googleReviewLink: true,
    winBackAndUplift: true,
    referralsAndBonuses: true,
    geopush: true,
    sharedCard: true,
    accountantCsv: true,
    posAndApi: true,
    poweredByFooter: false,
  },
};

/**
 * Resolves effective feature entitlements for a business, combining its active PlanTier
 * with any Super Admin per-shop featureOverrides.
 */
export function getBusinessEntitlements(business: Business): PlanEntitlements {
  const base = PLAN_LIMITS[business.plan || "free"];
  const ov = business.featureOverrides || {};
  const geopushEnabled = ov.geopush ?? base.geopush;

  return {
    ...base,
    pointsAndCoupons: ov.pointsAndCoupons ?? base.pointsAndCoupons,
    prepaidCards: ov.prepaidCards ?? base.prepaidCards,
    winBackAndUplift: ov.winBackAndUplift ?? base.winBackAndUplift,
    geopush: geopushEnabled,
    maxGeopushPoints: geopushEnabled ? Math.max(base.maxGeopushPoints, 3) : 0,
    sharedCard: ov.sharedCard ?? base.sharedCard,
    accountantCsv: ov.accountantCsv ?? base.accountantCsv,
    posAndApi: ov.posAndApi ?? base.posAndApi,
  };
}
