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
    footerNote: "Card footer: Powered by Stamply",
    cta: "Start free",
    features: [
      "1 stamp card",
      "Up to 100 members",
      "1 staff scanner login",
      "Apple & Google Wallet passes",
      "Rotating anti-fraud QR codes",
      "Basic owner dashboard",
      "50 wallet push messages / month",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    monthly: 15,
    annual: 150,
    tagline: "Stamp & points cards, done properly.",
    cta: "Start 14-day trial",
    features: [
      "1 location",
      "Stamp, points & coupon cards",
      "Up to 500 members",
      "2 staff logins + shift log",
      "Weekly ROI report in pounds (£)",
      "Google review link (policy-safe)",
      "200 messages / month",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    monthly: 29,
    annual: 290,
    tagline: "For shops that want regulars back on schedule.",
    badge: "Most shops pick this",
    highlight: true,
    founderNote: "First 25 shops: £19/month locked for 12 months.",
    cta: "Start 14-day trial",
    features: [
      "Everything in Starter",
      "Unlimited members",
      "Win-back & 21-day lapsed alerts",
      "Measured uplift (10% holdout test)",
      "Referrals, birthdays & quiet-hour bonuses",
      "Geopush lock-screen alerts (up to 3 points)",
      "Preston shared neighbourhood card",
      "5 staff logins · 500 messages / month",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    monthly: 59,
    annual: 590,
    tagline: "For multi-site shops and accountants who ask questions.",
    cta: "Start 14-day trial",
    features: [
      "Up to 3 locations included",
      "Everything in Growth",
      "Prepaid packs, gift cards & tiers",
      "0% commission via your own Stripe",
      "Accountant liability reports (CSV)",
      "Geopush (up to 10 points)",
      "POS integrations (SumUp, Square) & API",
      "15 staff logins · 1,000 messages / month",
      "Done-for-you setup call + starter kit",
    ],
  },
];

export const COMPARISON_ROWS: {
  label: string;
  note: string;
  values: [string, string, string, string];
}[] = [
  {
    label: "Apple & Google Wallet passes",
    note: "Signed server-side, updated live with zero customer app.",
    values: ["✓", "✓", "✓", "✓"],
  },
  {
    label: "Stamp cards",
    note: "Buy X get 1 free with 2-second counter scanning.",
    values: ["✓", "✓", "✓", "✓"],
  },
  {
    label: "Points & coupon cards",
    note: "Reward by spend in pounds or send quiet-afternoon offers.",
    values: ["—", "✓", "✓", "✓"],
  },
  {
    label: "Prepaid packs & gift cards",
    note: "Get paid this month for next month's visits (0% commission).",
    values: ["—", "—", "—", "✓"],
  },
  {
    label: "Staff anti-fraud & rotating QR",
    note: "60-second rotating scan codes, one-stamp window, and audit log.",
    values: ["✓", "✓", "✓", "✓"],
  },
  {
    label: "Lapsed alerts & win-back",
    note: "Flags regulars missing 21+ days with one-tap opted-in messages.",
    values: ["—", "—", "✓", "✓"],
  },
  {
    label: "Measured uplift (10% holdout)",
    note: "Compares messaged regulars against an unmessaged control group.",
    values: ["—", "—", "✓", "✓"],
  },
  {
    label: "Geopush lock-screen alerts",
    note: "Surfaces the card near your shop when iOS/Android allows.",
    values: ["—", "—", "Up to 3", "Up to 10"],
  },
  {
    label: "Preston shared neighbourhood card",
    note: "Earn across independent shops in one shared local network.",
    values: ["—", "—", "✓", "✓"],
  },
  {
    label: "ROI report in pounds (£)",
    note: "Returning regular spend minus reward ingredient cost.",
    values: ["Basic", "✓", "✓", "✓"],
  },
  {
    label: "Accountant liability CSV",
    note: "Monthly outstanding points/prepaid balances and breakage.",
    values: ["—", "—", "—", "✓"],
  },
  {
    label: "POS integration & API webhooks",
    note: "Connects with UK tills (SumUp, Square) and custom tools.",
    values: ["—", "—", "—", "✓"],
  },
  {
    label: "Staff logins",
    note: "Separate PIN logins per team member.",
    values: ["1", "2", "5", "15"],
  },
  {
    label: "Included messages / month",
    note: "Extra messages at cost + 20%, shown before you send.",
    values: ["50", "200", "500", "1,000"],
  },
  {
    label: "Locations included",
    note: "Extra locations £9/mo (Starter/Growth) or £7/mo (Pro).",
    values: ["1", "1", "1", "Up to 3"],
  },
  {
    label: "Done-for-you setup call",
    note: "15-minute live setup + Preston counter starter kit.",
    values: ["—", "—", "—", "✓"],
  },
];

export const PRICING_FAQS = [
  {
    q: "Why is there a free plan?",
    a: "Because one stamp card on one counter shouldn't cost money to try. It also helps us build a shared network in Preston, which is worth more to everyone the more shops join.",
  },
  {
    q: "Do I need a card to start the 14-day trial?",
    a: "No. Pick a plan, use it for 14 days, then decide. We'll remind you on day 10, 12, and 13 so there are no surprises.",
  },
  {
    q: "How does your pricing compare to other wallet loyalty tools?",
    a: "Most rivals start at £19/month for stamp-only and jump to £39–£99/month for Geopush, multiple card types, and multi-site tools. We give you a free starter tier, £15 Starter, £29 Growth (with measured uplift and the shared local card), and £59 Pro.",
  },
  {
    q: "What counts as a message?",
    a: "Each message sent to one customer. A message to 100 regulars counts as 100. You'll see your usage clearly on the dashboard, and any extras are shown at cost + 20% before you send.",
  },
  {
    q: "What happens to my customer list if I cancel?",
    a: "You own every row. Export your full member list as CSV or JSON any time. Once you close your account, we purge records within 30 days.",
  },
  {
    q: "Is the founder offer really limited to 25 shops?",
    a: "Yes. The first 25 independent shops lock Growth at £19/month for 12 months in exchange for an honest testimonial and permission to photograph the counter.",
  },
];
