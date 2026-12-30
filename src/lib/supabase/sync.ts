import { createClient, isSupabaseConfigured } from "./client";
import { Business, StamplyState } from "../types";

interface DbBusinessRow {
  id: string;
  name: string;
  slug: string;
  category: string;
  country?: string;
  design_id?: string;
  brand_color: string;
  accent_color: string;
  logo_url?: string | null;
  photo_url?: string | null;
  reward_title: string;
  stamps_required: number;
  active_passes: number;
  total_stamps: number;
  status: "active" | "paused" | "pilot";
  plan?: "free" | "starter" | "growth" | "pro";
  founder_rate_locked?: boolean;
  card_type?: "stamp" | "points" | "coupon" | "prepaid";
  messages_used?: number;
  feature_overrides?: Business["featureOverrides"];
  automations?: Business["automations"];
  pos_connected?: string[];
  webhook_url?: string | null;
  api_key?: string | null;
  owner_name?: string;
  owner_email?: string;
  owner_mobile?: string;
  onboarding_step?: number;
  onboarding_completed?: boolean;
  created_at: string;
}

export async function hydrateStateFromSupabase(
  localState: StamplyState
): Promise<StamplyState> {
  if (!isSupabaseConfigured()) return localState;
  const supabase = createClient();
  if (!supabase) return localState;

  try {
    const { data: bizRows } = await supabase
      .from("businesses")
      .select("*")
      .order("created_at", { ascending: false });

    if (!bizRows || bizRows.length === 0) return localState;

    const mappedBusinesses: Business[] = (bizRows as DbBusinessRow[]).map((row) => {
      const localMatch = localState.businesses.find((b) => b.slug === row.slug);
      return {
        id: row.id,
        name: row.name,
        slug: row.slug,
        category: row.category || "Café",
        country: row.country || "United Kingdom",
        designId: row.design_id || localMatch?.designId || "classic",
        brandColor: row.brand_color || "#17181B",
        accentColor: row.accent_color || "#D9432F",
        logoEmoji: "",
        logoUrl: row.logo_url || localMatch?.logoUrl,
        photoUrl: row.photo_url || localMatch?.photoUrl,
        rewardTitle: row.reward_title || "One free coffee on the house",
        stampsRequired: row.stamps_required || 8,
        activePasses: row.active_passes ?? 0,
        totalStamps: row.total_stamps ?? 0,
        status: row.status || "pilot",
        plan: row.plan || "free",
        founderRateLocked: Boolean(row.founder_rate_locked),
        cardType: row.card_type || "stamp",
        messagesUsed: row.messages_used ?? 0,
        featureOverrides: row.feature_overrides || {},
        automations: row.automations || localMatch?.automations,
        geopushLocations: localMatch?.geopushLocations || [],
        staffMembers: localMatch?.staffMembers || [],
        campaigns: localMatch?.campaigns || [],
        locations: localMatch?.locations || ["Main Counter"],
        posConnected: Array.isArray(row.pos_connected) ? row.pos_connected : [],
        webhookUrl: row.webhook_url || undefined,
        apiKey: row.api_key || undefined,
        ownerName: row.owner_name || localMatch?.ownerName,
        ownerEmail: row.owner_email || localMatch?.ownerEmail,
        ownerMobile: row.owner_mobile || localMatch?.ownerMobile,
        onboardingStep:
          row.onboarding_step ?? localMatch?.onboardingStep ?? (row.status === "active" ? 6 : 4),
        onboardingCompleted:
          row.onboarding_completed ?? localMatch?.onboardingCompleted ?? row.status === "active",
        createdAt: (row.created_at || "").slice(0, 10),
      };
    });

    // Also pull live customers if user has RLS permission (e.g. signed-in super_admin or merchant)
    const { data: custRows } = await supabase
      .from("customers")
      .select("*")
      .is("deleted_at", null)
      .order("created_at", { ascending: false });

    const mappedCustomers =
      custRows && custRows.length > 0
        ? custRows.map((c) => ({
            id: c.id as string,
            businessId: c.business_id as string,
            name: c.name as string,
            contact: (c.phone ? `${c.email} · ${c.phone}` : c.email) as string,
            stamps: (c.stamps ?? 0) as number,
            totalVisits: (c.total_visits ?? 1) as number,
            rewardsRedeemed: (c.rewards_redeemed ?? 0) as number,
            walletType: (c.wallet_type === "google" ? "google" : "apple") as "apple" | "google",
            lastVisitDaysAgo: Math.max(
              0,
              Math.floor(
                (Date.now() - new Date(c.last_visit_at || c.created_at).getTime()) /
                  (1000 * 60 * 60 * 24)
              )
            ),
          }))
        : localState.customers;

    return {
      ...localState,
      businesses: mappedBusinesses,
      customers: mappedCustomers,
    };
  } catch {
    return localState;
  }
}
