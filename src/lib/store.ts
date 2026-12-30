import { Business, Customer, InviteCode, SessionUser, StamplyState } from "./types";

const STORAGE_KEY = "stamply_state_v2";

const seedBusinesses: Business[] = [
  {
    id: "biz-amber-roast",
    name: "Amber Roast Coffee",
    slug: "amber-roast",
    category: "Café",
    country: "United Kingdom",
    designId: "classic",
    brandColor: "#17181B",
    accentColor: "#D9432F",
    logoEmoji: "",
    rewardTitle: "One free coffee on the house",
    stampsRequired: 8,
    activePasses: 342,
    totalStamps: 1894,
    status: "active",
    plan: "growth",
    founderRateLocked: true,
    ownerName: "Sam Taylor",
    ownerEmail: "sam@amberroast.co.uk",
    onboardingStep: 6,
    onboardingCompleted: true,
    cardType: "stamp",
    messagesUsed: 142,
    automations: {
      quietHoursBonus: true,
      birthdayReward: true,
      referralEnabled: true,
      prestonSharedCard: true,
      googleReviewUrl: "https://g.page/r/amber-roast-preston/review",
    },
    geopushLocations: [
      {
        id: "geo-1",
        label: "Fishergate Counter",
        address: "42 Fishergate, Preston PR1 2AD",
        message: "1 stamp away from a free flat white. Pop in before 10am.",
      },
    ],
    staffMembers: [
      { id: "st-1", name: "Sam Taylor (Owner)", pin: "1024", role: "owner", stampsToday: 28 },
      { id: "st-2", name: "Chloe Patel", pin: "4481", role: "staff", stampsToday: 19 },
    ],
    campaigns: [
      {
        id: "cmp-1",
        sentAt: "2026-12-22",
        targetCount: 36,
        holdoutCount: 4,
        message: "Missed your morning flat white — double stamps until Thursday.",
        returnedMessagedPct: 29,
        returnedHoldoutPct: 15,
      },
    ],
    locations: ["42 Fishergate, Preston PR1 2AD"],
    posConnected: [],
    createdAt: "2026-11-12",
  },
  {
    id: "biz-velvet-crumb",
    name: "Velvet Crumb Bakery",
    slug: "velvet-crumb",
    category: "Bakery",
    country: "United Kingdom",
    designId: "awning",
    brandColor: "#B4331F",
    accentColor: "#D9432F",
    logoEmoji: "",
    rewardTitle: "Free artisan pastry box",
    stampsRequired: 6,
    activePasses: 198,
    totalStamps: 924,
    status: "pilot",
    plan: "starter",
    ownerName: "Hannah Brooks",
    ownerEmail: "hannah@velvetcrumb.co.uk",
    onboardingStep: 5,
    onboardingCompleted: false,
    cardType: "stamp",
    messagesUsed: 44,
    automations: {
      quietHoursBonus: false,
      birthdayReward: false,
      referralEnabled: false,
      prestonSharedCard: false,
      googleReviewUrl: "https://g.page/r/velvet-crumb-preston/review",
    },
    geopushLocations: [],
    staffMembers: [
      { id: "st-3", name: "Hannah Brooks", pin: "2091", role: "owner", stampsToday: 14 },
    ],
    campaigns: [],
    locations: ["18 Guildhall St, Preston PR1 3NU"],
    posConnected: [],
    createdAt: "2026-12-02",
  },
  {
    id: "biz-north-barbers",
    name: "North Street Barbers",
    slug: "north-street-barbers",
    category: "Barbers",
    country: "United Kingdom",
    designId: "ticket",
    brandColor: "#261A14",
    accentColor: "#B45309",
    logoEmoji: "",
    rewardTitle: "50% off your 6th trim",
    stampsRequired: 6,
    activePasses: 144,
    totalStamps: 612,
    status: "active",
    plan: "pro",
    ownerName: "Marcus Reid",
    ownerEmail: "marcus@northstbarbers.co.uk",
    onboardingStep: 6,
    onboardingCompleted: true,
    cardType: "prepaid",
    messagesUsed: 218,
    automations: {
      quietHoursBonus: true,
      birthdayReward: true,
      referralEnabled: true,
      prestonSharedCard: true,
      googleReviewUrl: "https://g.page/r/north-st-barbers/review",
    },
    geopushLocations: [
      {
        id: "geo-2",
        label: "North Street Flagship",
        address: "11 North Rd, Preston PR1 1YA",
        message: "Been 4 weeks? Walk-in chair free this afternoon.",
      },
    ],
    staffMembers: [
      { id: "st-4", name: "Marcus Reid", pin: "8821", role: "owner", stampsToday: 11 },
      { id: "st-5", name: "Liam Gallagher", pin: "3319", role: "manager", stampsToday: 9 },
    ],
    campaigns: [],
    locations: ["11 North Rd, Preston PR1 1YA", "74 Friargate, Preston PR1 2AT"],
    posConnected: ["SumUp"],
    apiKey: "stmp_live_98a7c4e1b2d0f412",
    webhookUrl: "https://northstbarbers.co.uk/api/stamply-webhook",
    createdAt: "2026-12-10",
  },
];

const seedInviteCodes: InviteCode[] = [
  {
    id: "inv-1",
    code: "PILOT-COFFEE-26",
    businessId: "biz-amber-roast",
    note: "Amber Roast owner onboarding",
    maxUses: 10,
    usesCount: 0,
    isActive: true,
    createdAt: "2026-12-15",
  },
  {
    id: "inv-2",
    code: "EARLY-ACCESS-01",
    businessId: null,
    note: "General founding shop pilot code",
    maxUses: 25,
    usesCount: 1,
    isActive: true,
    createdAt: "2026-12-20",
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
    lastVisitDaysAgo: 24,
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
    lastVisitDaysAgo: 28,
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
  {
    id: "cust-6",
    businessId: "biz-north-barbers",
    name: "Oliver Grant",
    contact: "oliver@example.com",
    stamps: 4,
    totalVisits: 16,
    rewardsRedeemed: 2,
    walletType: "apple",
    lastVisitDaysAgo: 22,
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
    const parsed = JSON.parse(raw) as StamplyState;
    // Backfill default plan for any older entries
    parsed.businesses = parsed.businesses.map((b) => ({
      ...b,
      plan: b.plan || "free",
    }));
    return parsed;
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
