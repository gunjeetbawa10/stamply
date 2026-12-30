export interface PlanConfig {
  id: "free" | "starter" | "growth" | "pro";
  name: string;
  monthly: number;
  annual: number;
  tagline: string;
  badge?: string;
  highlight?: boolean;
  founderNote?: string;
  footerNote?: string;
  cta: string;
  features: string[];
}

export const PRICING_PLANS: PlanConfig[] = [
  {
    id: "free",
    name: "Free",
    monthly: 0,
    annual: 0,
    tagline: "For one counter that's just getting started.",
    footerNote: "Powered by Stamply",
    cta: "Start free",
    features: [
      "1 stamp card",
      "Up to 100 members",
      "1 staff login",
      "Apple and Google Wallet passes",
      "Basic dashboard",
      "50 messages a month",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    monthly: 15,
    annual: 150,
    tagline: "Stamp cards, done properly.",
    cta: "Start 30-day trial",
    features: [
      "1 location",
      "Stamp and points cards",
      "Up to 500 members",
      "2 staff logins",
      "ROI report in pounds",
      "Google review link",
      "200 messages a month",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    monthly: 29,
    annual: 290,
    tagline: "For shops that want regulars to come back on schedule.",
    badge: "Most shops pick this",
    highlight: true,
    founderNote: "First 25 shops: £19/month locked for 12 months.",
    cta: "Start 30-day trial",
    features: [
      "Everything in Starter",
      "Win-back and lapsed alerts",
      "Referrals, birthdays & milestones",
      "Time-based bonuses",
      "Geopush (up to 3 points)",
      "Measured uplift (10% holdout)",
      "Preston shared card",
      "5 staff logins",
      "500 messages a month",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    monthly: 59,
    annual: 590,
    tagline: "For shops with more than one counter and an accountant who asks questions.",
    cta: "Start 30-day trial",
    features: [
      "Up to 3 locations",
      "Everything in Growth",
      "Geopush (up to 10 points)",
      "POS integration (Phase 2)",
      "Accountant liability reports (CSV)",
      "Prepaid and gift cards",
      "API access & webhooks",
      "15 staff logins",
      "1,000 messages a month + setup call",
    ],
  },
];

export const COMPARISON_ROWS: { label: string; values: [string, string, string, string] }[] = [
  { label: "Stamp cards", values: ["✓", "✓", "✓", "✓"] },
  { label: "Points cards", values: ["—", "✓", "✓", "✓"] },
  { label: "Prepaid & gift cards", values: ["—", "—", "—", "✓"] },
  { label: "Win-back messages", values: ["—", "—", "✓", "✓"] },
  { label: "Referral links", values: ["—", "—", "✓", "✓"] },
  { label: "Geopush", values: ["—", "—", "Up to 3", "Up to 10"] },
  { label: "Measured uplift (10% holdout)", values: ["—", "—", "✓", "✓"] },
  { label: "ROI report", values: ["Basic", "✓", "✓", "✓"] },
  { label: "Preston shared card", values: ["—", "—", "✓", "✓"] },
  { label: "Accountant reports (CSV)", values: ["—", "—", "—", "✓"] },
  { label: "API access", values: ["—", "—", "—", "✓"] },
  { label: "Staff logins", values: ["1", "2", "5", "15"] },
  { label: "Messages a month", values: ["50", "200", "500", "1,000"] },
  { label: "Locations", values: ["1", "1", "1", "Up to 3"] },
  { label: "Done-for-you setup call", values: ["—", "—", "—", "✓"] },
];
