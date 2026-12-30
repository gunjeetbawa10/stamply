import { Business, Customer, InviteCode, SessionUser, StamplyState } from "./types";

const STORAGE_KEY = "stamply_state_v1";

const seedBusinesses: Business[] = [
  {
    id: "biz-amber-roast",
    name: "Amber Roast Coffee",
    slug: "amber-roast",
    category: "Coffee Shop",
    brandColor: "#18181b",
    accentColor: "#f59e0b",
    logoEmoji: "☕",
    rewardTitle: "Free Handcrafted Latte",
    stampsRequired: 8,
    activePasses: 342,
    totalStamps: 1894,
    status: "active",
    createdAt: "2026-11-12",
  },
  {
    id: "biz-velvet-crumb",
    name: "Velvet Crumb Bakery",
    slug: "velvet-crumb",
    category: "Bakery & Cafe",
    brandColor: "#3b1d2a",
    accentColor: "#fb7185",
    logoEmoji: "🥐",
    rewardTitle: "Free Artisan Pastry Box",
    stampsRequired: 6,
    activePasses: 198,
    totalStamps: 924,
    status: "pilot",
    createdAt: "2026-12-02",
  },
  {
    id: "biz-matcha-haus",
    name: "Matcha Haus",
    slug: "matcha-haus",
    category: "Tea & Matcha Bar",
    brandColor: "#14291f",
    accentColor: "#34d399",
    logoEmoji: "🍵",
    rewardTitle: "Free Ceremonial Matcha",
    stampsRequired: 10,
    activePasses: 127,
    totalStamps: 511,
    status: "active",
    createdAt: "2026-12-10",
  },
];

const seedInviteCodes: InviteCode[] = [
  {
    id: "inv-1",
    code: "PILOT-COFFEE-26",
    businessId: "biz-amber-roast",
    note: "Amber Roast owner onboarding",
    maxUses: 1,
    usesCount: 0,
    isActive: true,
    createdAt: "2026-12-15",
  },
  {
    id: "inv-2",
    code: "EARLY-ACCESS-01",
    businessId: null,
    note: "General founding café invite",
    maxUses: 5,
    usesCount: 1,
    isActive: true,
    createdAt: "2026-12-20",
  },
  {
    id: "inv-3",
    code: "MATCHA-VIP-99",
    businessId: "biz-matcha-haus",
    note: "Matcha Haus manager invite",
    maxUses: 2,
    usesCount: 2,
    isActive: false,
    createdAt: "2026-12-10",
  },
];

const seedCustomers: Customer[] = [
  {
    id: "cust-1",
    businessId: "biz-amber-roast",
    name: "Maya Patel",
    contact: "maya@example.com",
    stamps: 7,
    totalVisits: 23,
    rewardsRedeemed: 2,
    walletType: "apple",
    lastVisitDaysAgo: 1,
  },
  {
    id: "cust-2",
    businessId: "biz-amber-roast",
    name: "Liam Chen",
    contact: "liam@example.com",
    stamps: 3,
    totalVisits: 11,
    rewardsRedeemed: 1,
    walletType: "google",
    lastVisitDaysAgo: 16,
  },
  {
    id: "cust-3",
    businessId: "biz-amber-roast",
    name: "Sofia Reyes",
    contact: "sofia@example.com",
    stamps: 5,
    totalVisits: 13,
    rewardsRedeemed: 1,
    walletType: "apple",
    lastVisitDaysAgo: 2,
  },
  {
    id: "cust-4",
    businessId: "biz-amber-roast",
    name: "Noah Brooks",
    contact: "noah@example.com",
    stamps: 1,
    totalVisits: 9,
    rewardsRedeemed: 1,
    walletType: "google",
    lastVisitDaysAgo: 21,
  },
  {
    id: "cust-5",
    businessId: "biz-velvet-crumb",
    name: "Elena Rostova",
    contact: "elena@example.com",
    stamps: 4,
    totalVisits: 10,
    rewardsRedeemed: 1,
    walletType: "apple",
    lastVisitDaysAgo: 3,
  },
];

export const DEFAULT_STATE: StamplyState = {
  businesses: seedBusinesses,
  inviteCodes: seedInviteCodes,
  customers: seedCustomers,
  session: null,
};

export function loadState(): StamplyState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_STATE));
      return DEFAULT_STATE;
    }
    return JSON.parse(raw) as StamplyState;
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: StamplyState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function generateInviteCode(prefix = "STMP"): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let part1 = "";
  let part2 = "";
  for (let i = 0; i < 4; i++) {
    part1 += chars[Math.floor(Math.random() * chars.length)];
    part2 += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix.toUpperCase()}-${part1}-${part2}`;
}

export function setDemoSession(user: SessionUser | null): StamplyState {
  const state = loadState();
  const next = { ...state, session: user };
  saveState(next);
  return next;
}
