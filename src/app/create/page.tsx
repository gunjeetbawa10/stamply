"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Coffee,
  Croissant,
  Dumbbell,
  Image as ImageIcon,
  Palette,
  Scissors,
  ShoppingBag,
  Star,
  Store,
  Upload,
  Utensils,
  Wine,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import {
  CardDesignStyle,
  WalletPassPreview,
} from "@/components/WalletPassPreview";
import { loadState, saveState } from "@/lib/store";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { Business } from "@/lib/types";

interface DesignTemplate {
  id: CardDesignStyle;
  name: string;
  vibe: string;
  headerBg: string;
  accentColor: string;
  cardBg: string;
  stampsRequired: number;
}

const CARD_DESIGNS: DesignTemplate[] = [
  {
    id: "classic",
    name: "Stamp & Ink",
    vibe: "Classic counter header + circular ink rings",
    headerBg: "#17181B",
    accentColor: "#D9432F",
    cardBg: "#FBF8F2",
    stampsRequired: 8,
  },
  {
    id: "ticket",
    name: "Roastery Ticket",
    vibe: "Notched stub edges + vintage star punches",
    headerBg: "#261A14",
    accentColor: "#B45309",
    cardBg: "#FAF6EE",
    stampsRequired: 8,
  },
  {
    id: "awning",
    name: "Café Awning",
    vibe: "Striped bistro canopy + rounded badge stamps",
    headerBg: "#B4331F",
    accentColor: "#D9432F",
    cardBg: "#FCF8F2",
    stampsRequired: 8,
  },
  {
    id: "ledger",
    name: "Swiss Ledger",
    vibe: "Ruled architectural grid + bold index numeral",
    headerBg: "#17181B",
    accentColor: "#17181B",
    cardBg: "#FFFFFF",
    stampsRequired: 8,
  },
  {
    id: "seal",
    name: "Archival Seal",
    vibe: "Double-framed italic crest + registration marks",
    headerBg: "#4A1D24",
    accentColor: "#9F1239",
    cardBg: "#FBF7F4",
    stampsRequired: 6,
  },
  {
    id: "split",
    name: "Boutique Split",
    vibe: "Two-tone block header + live progress bar",
    headerBg: "#0F172A",
    accentColor: "#D9432F",
    cardBg: "#F8FAFC",
    stampsRequired: 8,
  },
  {
    id: "botanical",
    name: "Botanical Studio",
    vibe: "Drawn leaf sprigs + calm natural layout",
    headerBg: "#143124",
    accentColor: "#2F7D4F",
    cardBg: "#F6FAF6",
    stampsRequired: 8,
  },
  {
    id: "poster",
    name: "Bold Poster",
    vibe: "Oversized uppercase type + solid block stamps",
    headerBg: "#17181B",
    accentColor: "#D9432F",
    cardBg: "#F4EFE6",
    stampsRequired: 8,
  },
  {
    id: "airmail",
    name: "Royal Airmail",
    vibe: "Diagonal postal stripe border + perforated stamp box",
    headerBg: "#1D3557",
    accentColor: "#D9432F",
    cardBg: "#FBF8F2",
    stampsRequired: 8,
  },
  {
    id: "barber",
    name: "Heritage Barber",
    vibe: "Vertical barbershop spine + scissor stamps",
    headerBg: "#17181B",
    accentColor: "#D9432F",
    cardBg: "#FAF7F1",
    stampsRequired: 6,
  },
  {
    id: "bakery",
    name: "Baker's Kraft",
    vibe: "Stitched kraft paper trim + pastry stamp tokens",
    headerBg: "#8B5E3C",
    accentColor: "#B4331F",
    cardBg: "#F6EFE2",
    stampsRequired: 8,
  },
  {
    id: "monolith",
    name: "Obsidian Monolith",
    vibe: "Matte black private-club card + crisp solid punches",
    headerBg: "#121316",
    accentColor: "#D9432F",
    cardBg: "#121316",
    stampsRequired: 8,
  },
];

const PLACE_TYPES = [
  { id: "Café", label: "Café", icon: Coffee, reward: "One free coffee on the house" },
  { id: "Bakery", label: "Bakery", icon: Croissant, reward: "Free artisan pastry box" },
  { id: "Bar", label: "Bar", icon: Wine, reward: "Free house drink on your 8th visit" },
  { id: "Restaurant", label: "Restaurant", icon: Utensils, reward: "Free dessert or starter" },
  { id: "Hair Salon", label: "Hair Salon", icon: Scissors, reward: "50% off your 6th cut" },
  { id: "Beauty", label: "Beauty", icon: Star, reward: "Free express treatment" },
  { id: "Gym", label: "Gym", icon: Dumbbell, reward: "Free shake or guest pass" },
  { id: "Studio", label: "Studio", icon: Building2, reward: "One free class on us" },
  { id: "Shop", label: "Shop", icon: ShoppingBag, reward: "£5 off your next purchase" },
  { id: "Something else", label: "Something else", icon: Store, reward: "Free loyalty reward" },
];

const COUNTRIES = [
  "United Kingdom",
  "Ireland",
  "United States",
  "Canada",
  "Australia",
  "New Zealand",
  "France",
  "Germany",
  "Spain",
  "Netherlands",
  "India",
  "Other",
];

const COLOR_SWATCHES = [
  { label: "Shop Ink", header: "#17181B", accent: "#D9432F" },
  { label: "Postal Red", header: "#B4331F", accent: "#D9432F" },
  { label: "Till Green", header: "#143124", accent: "#2F7D4F" },
  { label: "Espresso", header: "#261A14", accent: "#B45309" },
  { label: "Claret", header: "#4A1D24", accent: "#9F1239" },
  { label: "Navy Slate", header: "#0F172A", accent: "#D9432F" },
  { label: "Olive", header: "#2E3524", accent: "#4D7C0F" },
];

const TIMELINES = [
  { id: "Today", label: "Today", sub: "I want the QR on my counter before closing." },
  { id: "This week", label: "This week", sub: "Getting the team ready over the next few days." },
  { id: "This month", label: "This month", sub: "Planning our switch from paper cards soon." },
  { id: "In a few months", label: "In a few months", sub: "Just exploring or opening a new shop soon." },
];

export default function CreateCardWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState<number>(1);

  const [selectedDesign, setSelectedDesign] = useState<DesignTemplate>(CARD_DESIGNS[0]);
  const [placeType, setPlaceType] = useState<string>("Café");
  const [customPlace, setCustomPlace] = useState<string>("");
  const [businessName, setBusinessName] = useState<string>("");
  const [rewardTitle, setRewardTitle] = useState<string>("One free coffee on the house");
  const [country, setCountry] = useState<string>("United Kingdom");
  const [headerBg, setHeaderBg] = useState<string>(CARD_DESIGNS[0].headerBg);
  const [accentColor, setAccentColor] = useState<string>(CARD_DESIGNS[0].accentColor);
  const [cardBg, setCardBg] = useState<string>(CARD_DESIGNS[0].cardBg);
  const [logoUrl, setLogoUrl] = useState<string | undefined>(undefined);
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);

  const [firstName, setFirstName] = useState<string>("");
  const [lastName, setLastName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [mobile, setMobile] = useState<string>("");
  const [role, setRole] = useState<"owner" | "manager">("owner");
  const [timeline, setTimeline] = useState<string>("Today");
  const [draftSlug, setDraftSlug] = useState<string>("");

  const persistOnboardingProgress = async (nextStep: number, completed = false) => {
    const cleanName = businessName.trim();
    if (!cleanName) return;
    const activeTag = draftSlug || String(Date.now()).slice(-4);
    if (!draftSlug) setDraftSlug(activeTag);
    const finalCategory =
      placeType === "Something else" && customPlace.trim()
        ? customPlace.trim()
        : placeType;
    const slug = `${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${activeTag}`;

    const state = loadState();
    const existingIdx = state.businesses.findIndex((b) => b.slug === slug);
    const draftBiz: Business = {
      id: existingIdx !== -1 ? state.businesses[existingIdx].id : `biz-${activeTag}`,
      name: cleanName,
      slug,
      category: finalCategory,
      brandColor: headerBg,
      accentColor,
      logoEmoji: "",
      logoUrl,
      photoUrl,
      country,
      designId: selectedDesign.id,
      launchTimeline: timeline,
      ownerRole: role,
      ownerName: `${firstName.trim()} ${lastName.trim()}`.trim() || undefined,
      ownerEmail: email.trim() || undefined,
      ownerMobile: mobile.trim() || undefined,
      onboardingStep: nextStep,
      onboardingCompleted: completed,
      rewardTitle,
      stampsRequired: selectedDesign.stampsRequired,
      activePasses: completed ? 1 : 0,
      totalStamps: completed ? 1 : 0,
      status: completed ? "active" : "pilot",
      plan: "free",
      cardType: "stamp",
      messagesUsed: 0,
      locations: [`Main Counter, ${country}`],
      createdAt: new Date().toISOString().slice(0, 10),
    };

    if (existingIdx !== -1) {
      state.businesses[existingIdx] = { ...state.businesses[existingIdx], ...draftBiz };
    } else {
      state.businesses.unshift(draftBiz);
    }
    saveState(state);

    if (isSupabaseConfigured()) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("businesses").upsert(
          {
            name: cleanName,
            slug,
            category: finalCategory,
            country,
            design_id: selectedDesign.id,
            brand_color: headerBg,
            accent_color: accentColor,
            card_bg: cardBg,
            reward_title: rewardTitle,
            stamps_required: selectedDesign.stampsRequired,
            owner_name: `${firstName.trim()} ${lastName.trim()}`.trim(),
            owner_email: email.trim(),
            owner_mobile: mobile.trim(),
            owner_role: role,
            launch_timeline: timeline,
            onboarding_step: nextStep,
            onboarding_completed: completed,
            status: "pilot",
          },
          { onConflict: "slug" }
        );
      }
    }
  };

  const handleSelectDesign = (design: DesignTemplate) => {
    setSelectedDesign(design);
    setHeaderBg(design.headerBg);
    setAccentColor(design.accentColor);
    setCardBg(design.cardBg);
  };

  const handleSelectPlace = (place: (typeof PLACE_TYPES)[number]) => {
    setPlaceType(place.id);
    setRewardTitle(place.reward);
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string | undefined) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setter(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFinish = async () => {
    const state = loadState();
    const finalCategory =
      placeType === "Something else" && customPlace.trim()
        ? customPlace.trim()
        : placeType;
    const cleanName = businessName.trim() || "My Local Shop";
    const slug = `${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${String(
      Date.now()
    ).slice(-4)}`;
    let newId = `biz-${Date.now()}`;

    if (isSupabaseConfigured()) {
      const supabase = createClient();
      if (supabase) {
        const { data } = await supabase
          .from("businesses")
          .insert({
            name: cleanName,
            slug,
            category: finalCategory,
            country,
            design_id: selectedDesign.id,
            brand_color: headerBg,
            accent_color: accentColor,
            card_bg: cardBg,
            reward_title: rewardTitle,
            stamps_required: selectedDesign.stampsRequired,
            owner_name: `${firstName.trim()} ${lastName.trim()}`.trim(),
            owner_email: email.trim(),
            owner_mobile: mobile.trim(),
            owner_role: role,
            launch_timeline: timeline,
            onboarding_step: 6,
            onboarding_completed: true,
            status: "pilot",
          })
          .select("id")
          .maybeSingle();
        if (data?.id) newId = data.id;
      }
    }

    const newBusiness: Business = {
      id: newId,
      name: cleanName,
      slug,
      category: finalCategory,
      brandColor: headerBg,
      accentColor,
      logoEmoji: "",
      logoUrl,
      photoUrl,
      country,
      designId: selectedDesign.id,
      launchTimeline: timeline,
      ownerRole: role,
      ownerName: `${firstName.trim()} ${lastName.trim()}`.trim(),
      ownerEmail: email.trim(),
      ownerMobile: mobile.trim(),
      onboardingStep: 6,
      onboardingCompleted: true,
      rewardTitle,
      stampsRequired: selectedDesign.stampsRequired,
      activePasses: 1,
      totalStamps: 1,
      status: "pilot",
      plan: "growth",
      cardType: "stamp",
      messagesUsed: 0,
      locations: [`Main Counter, ${country}`],
      staffMembers: [
        {
          id: `st-${Date.now()}`,
          name: `${firstName.trim()} ${lastName.trim()}`.trim() || "Owner",
          pin: String(Math.floor(1000 + Math.random() * 9000)),
          role,
          stampsToday: 1,
        },
      ],
      createdAt: new Date().toISOString().slice(0, 10),
    };

    state.businesses.unshift(newBusiness);
    state.session = {
      id: `usr-${Date.now()}`,
      email: email.trim() || "owner@shop.co.uk",
      fullName: `${firstName.trim()} ${lastName.trim()}`.trim() || "Shop Owner",
      role: "merchant",
      businessId: newId,
    };
    saveState(state);
    router.push(`/dashboard?biz=${newId}`);
  };

  const stepLabels = [
    "Design",
    "Place",
    "Name",
    "Style & Media",
    "Your Details",
    "Launch",
  ];

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-5 sm:px-6 py-10 sm:py-14">
        {/* Progress Indicator */}
        <div className="mb-10">
          <div className="flex items-center justify-between gap-4 mb-3">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
              Step {step} of 6 · {stepLabels[step - 1]}
            </p>
            <p className="font-mono text-xs text-[var(--ink-muted)]">
              1-minute Wallet builder
            </p>
          </div>
          <div className="grid grid-cols-6 gap-1.5">
            {stepLabels.map((lbl, idx) => (
              <div
                key={lbl}
                className={`h-1.5 transition-colors ${
                  idx + 1 <= step ? "bg-[var(--accent)]" : "bg-[var(--rule)]"
                }`}
              />
            ))}
          </div>
        </div>

        {/* STEP 1: 12 STRUCTURALLY UNIQUE CARD DESIGNS + START BUTTON */}
        {step === 1 ? (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-4xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.02]">
                  Pick a unique card <em className="italic font-normal">layout.</em>
                </h1>
                <p className="mt-3 text-base sm:text-lg text-[var(--ink-muted)] max-w-xl">
                  Twelve distinct card architectures — from Royal Airmail stamps and Heritage
                  Barber ribbons to Obsidian Monolith, Baker&apos;s Kraft, notched roastery
                  tickets, and Swiss grids. Pick your favourite and tap Start.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-base font-medium shadow-[6px_6px_0px_#17181B] transition-colors cursor-pointer shrink-0"
              >
                Start with {selectedDesign.name} <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {CARD_DESIGNS.map((design, i) => {
                const isSelected = selectedDesign.id === design.id;
                return (
                  <motion.button
                    key={design.id}
                    type="button"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.25 }}
                    onClick={() => handleSelectDesign(design)}
                    className={`text-left p-3.5 border-2 transition-all cursor-pointer flex flex-col justify-between bg-[var(--surface)] ${
                      isSelected
                        ? "border-[var(--ink)] shadow-[8px_8px_0px_#D9432F] -translate-y-1"
                        : "border-[var(--rule)] hover:border-[var(--ink)]"
                    }`}
                  >
                    <div className="w-full pointer-events-none">
                      <WalletPassPreview
                        businessName={design.name}
                        designStyle={design.id}
                        headerBg={design.headerBg}
                        accentColor={design.accentColor}
                        cardBg={design.cardBg}
                        totalStamps={design.stampsRequired}
                        initialStamps={4}
                        interactive={false}
                        compact
                      />
                    </div>

                    <div className="mt-3.5 pt-3 border-t border-[var(--rule)] flex items-center justify-between gap-2">
                      <div>
                        <p className="font-medium text-sm text-[var(--ink)]">
                          0{i + 1} · {design.name}
                        </p>
                        <p className="text-[11px] text-[var(--ink-muted)] mt-0.5 leading-snug">
                          {design.vibe}
                        </p>
                      </div>
                      {isSelected && (
                        <span className="w-6 h-6 bg-[var(--accent)] text-[var(--chalk)] flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                        </span>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-10 py-4 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-base font-medium shadow-[6px_6px_0px_#17181B] transition-colors cursor-pointer"
              >
                Start <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ) : (
          /* STEPS 2–6: TWO-COLUMN LAYOUT WITH REAL-TIME LIVE CARD PREVIEW */
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 bg-[var(--surface)] border-2 border-[var(--ink)] p-6 sm:p-9 shadow-[8px_8px_0px_#DDD6C8]">
              <AnimatePresence mode="wait">
                {/* STEP 2 */}
                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div>
                      <h1 className="font-display text-3xl sm:text-4xl font-medium">
                        What kind of place do you run?
                      </h1>
                      <p className="text-sm text-[var(--ink-muted)] mt-1.5">
                        We&apos;ll tailor the reward wording to match your counter.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {PLACE_TYPES.map((place) => {
                        const Icon = place.icon;
                        const active = placeType === place.id;
                        return (
                          <button
                            key={place.id}
                            type="button"
                            onClick={() => handleSelectPlace(place)}
                            className={`p-4 border text-left transition-all cursor-pointer flex items-center gap-3 ${
                              active
                                ? "bg-[var(--ink)] text-[var(--chalk)] border-[var(--ink)] shadow-[4px_4px_0px_#D9432F]"
                                : "bg-[var(--paper)] text-[var(--ink)] border-[var(--rule)] hover:border-[var(--ink)]"
                            }`}
                          >
                            <Icon
                              className={`w-4 h-4 shrink-0 ${
                                active ? "text-[var(--accent)]" : "text-[var(--ink-muted)]"
                              }`}
                              strokeWidth={1.5}
                            />
                            <span className="text-sm font-medium">{place.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {placeType === "Something else" && (
                      <div>
                        <label className="block font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)] mb-1.5">
                          Tell us what kind of place
                        </label>
                        <input
                          type="text"
                          value={customPlace}
                          onChange={(e) => setCustomPlace(e.target.value)}
                          placeholder="e.g. Florist, Dog Groomer, Car Wash"
                          className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--ink)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                        />
                      </div>
                    )}

                    <div className="pt-4 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" /> Back to designs
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium cursor-pointer"
                      >
                        Continue <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 3 */}
                {step === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div>
                      <h1 className="font-display text-3xl sm:text-4xl font-medium">
                        What&apos;s your business name?
                      </h1>
                      <p className="text-sm text-[var(--ink-muted)] mt-1.5">
                        Watch it appear live on your{" "}
                        <strong className="text-[var(--ink)]">{selectedDesign.name}</strong> card
                        as you type.
                      </p>
                    </div>

                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)] mb-1.5">
                        Business name *
                      </label>
                      <input
                        type="text"
                        autoFocus
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="e.g. Mill & Bean Coffee"
                        className="w-full px-4 py-3.5 bg-[var(--paper)] border-2 border-[var(--ink)] text-base font-medium text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                      />
                    </div>

                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)] mb-1.5">
                        Reward text on the card
                      </label>
                      <input
                        type="text"
                        value={rewardTitle}
                        onChange={(e) => setRewardTitle(e.target.value)}
                        placeholder="One free coffee on the house"
                        className="w-full px-4 py-3 bg-[var(--paper)] border border-[var(--rule)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--ink)]"
                      />
                    </div>

                    <div className="pt-4 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" /> Back
                      </button>
                      <button
                        type="button"
                        disabled={!businessName.trim()}
                        onClick={() => {
                          persistOnboardingProgress(4, false);
                          setStep(4);
                        }}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium disabled:opacity-45 cursor-pointer"
                      >
                        Continue <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 4 */}
                {step === 4 && (
                  <motion.div
                    key="step-4"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div>
                      <h1 className="font-display text-3xl sm:text-4xl font-medium">
                        Country, colours, logo &amp; photos.
                      </h1>
                      <p className="text-sm text-[var(--ink-muted)] mt-1.5">
                        Every tweak updates your Wallet pass preview instantly.
                      </p>
                    </div>

                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)] mb-1.5">
                        Which country are you in?
                      </label>
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--ink)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                      >
                        {COUNTRIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)] mb-2">
                        <Palette className="w-3.5 h-3.5" /> Card colour
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        {COLOR_SWATCHES.map((swatch) => {
                          const active =
                            headerBg === swatch.header && accentColor === swatch.accent;
                          return (
                            <button
                              key={swatch.label}
                              type="button"
                              onClick={() => {
                                setHeaderBg(swatch.header);
                                setAccentColor(swatch.accent);
                              }}
                              className={`inline-flex items-center gap-2 px-3 py-1.5 border text-xs cursor-pointer ${
                                active
                                  ? "border-[var(--ink)] bg-[var(--paper)] font-semibold"
                                  : "border-[var(--rule)] bg-[var(--surface)]"
                              }`}
                            >
                              <span
                                className="w-4 h-4 rounded-full border border-black/20"
                                style={{ backgroundColor: swatch.header }}
                              />
                              {swatch.label}
                            </button>
                          );
                        })}
                        <label className="inline-flex items-center gap-2 px-3 py-1.5 border border-[var(--rule)] bg-[var(--surface)] text-xs cursor-pointer">
                          <span>Custom</span>
                          <input
                            type="color"
                            value={headerBg}
                            onChange={(e) => setHeaderBg(e.target.value)}
                            className="w-5 h-5 cursor-pointer"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <label className="border-2 border-dashed border-[var(--rule)] hover:border-[var(--ink)] bg-[var(--paper)] p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-colors">
                        <Upload className="w-5 h-5 text-[var(--accent)] mb-2" strokeWidth={1.5} />
                        <span className="text-xs font-medium text-[var(--ink)]">
                          {logoUrl ? "Change shop logo" : "Add your logo"}
                        </span>
                        <span className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                          PNG or JPG
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, setLogoUrl)}
                          className="hidden"
                        />
                      </label>

                      <label className="border-2 border-dashed border-[var(--rule)] hover:border-[var(--ink)] bg-[var(--paper)] p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-colors">
                        <ImageIcon className="w-5 h-5 text-[var(--accent)] mb-2" strokeWidth={1.5} />
                        <span className="text-xs font-medium text-[var(--ink)]">
                          {photoUrl ? "Change shop photo" : "Add a shop photo"}
                        </span>
                        <span className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                          Cover strip on the card
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, setPhotoUrl)}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="pt-4 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" /> Back
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          persistOnboardingProgress(5, false);
                          setStep(5);
                        }}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium cursor-pointer"
                      >
                        Continue <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 5 */}
                {step === 5 && (
                  <motion.div
                    key="step-5"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-5"
                  >
                    <div>
                      <h1 className="font-display text-3xl sm:text-4xl font-medium">
                        Who are we setting this up for?
                      </h1>
                      <p className="text-sm text-[var(--ink-muted)] mt-1.5">
                        Enter your details so we can open your live dashboard.
                      </p>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)] mb-1">
                          First name *
                        </label>
                        <input
                          type="text"
                          required
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="Sam"
                          className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--ink)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)] mb-1">
                          Last name *
                        </label>
                        <input
                          type="text"
                          required
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="Taylor"
                          className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--ink)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)] mb-1">
                        Email address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="sam@millandbean.co.uk"
                        className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--ink)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                      />
                    </div>

                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)] mb-1">
                        Mobile number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="+44 7700 900000"
                        className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--ink)] text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                      />
                    </div>

                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)] mb-2">
                        Your role
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {(["owner", "manager"] as const).map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setRole(r)}
                            className={`py-3 border text-sm font-medium capitalize cursor-pointer transition-colors ${
                              role === r
                                ? "bg-[var(--ink)] text-[var(--chalk)] border-[var(--ink)]"
                                : "bg-[var(--paper)] text-[var(--ink)] border-[var(--rule)] hover:border-[var(--ink)]"
                            }`}
                          >
                            I&apos;m the {r}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setStep(4)}
                        className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" /> Back
                      </button>
                      <button
                        type="button"
                        disabled={!firstName.trim() || !lastName.trim() || !email.trim()}
                        onClick={() => {
                          persistOnboardingProgress(6, false);
                          setStep(6);
                        }}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium disabled:opacity-45 cursor-pointer"
                      >
                        Continue <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 6 */}
                {step === 6 && (
                  <motion.div
                    key="step-6"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div>
                      <h1 className="font-display text-3xl sm:text-4xl font-medium">
                        When would you like your card running?
                      </h1>
                      <p className="text-sm text-[var(--ink-muted)] mt-1.5">
                        Pick your pace — then jump straight into your live dashboard.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {TIMELINES.map((item) => {
                        const active = timeline === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setTimeline(item.id)}
                            className={`w-full p-4 border text-left flex items-center justify-between gap-4 cursor-pointer transition-all ${
                              active
                                ? "bg-[var(--ink)] text-[var(--chalk)] border-[var(--ink)] shadow-[5px_5px_0px_#D9432F]"
                                : "bg-[var(--paper)] text-[var(--ink)] border-[var(--rule)] hover:border-[var(--ink)]"
                            }`}
                          >
                            <div>
                              <p className="font-medium text-base">{item.label}</p>
                              <p
                                className={`text-xs mt-0.5 ${
                                  active ? "text-zinc-300" : "text-[var(--ink-muted)]"
                                }`}
                              >
                                {item.sub}
                              </p>
                            </div>
                            {active && (
                              <Check className="w-5 h-5 text-[var(--accent)] shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-4 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setStep(5)}
                        className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" /> Back
                      </button>
                      <button
                        type="button"
                        onClick={handleFinish}
                        className="inline-flex items-center gap-2 px-7 py-3.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--chalk)] text-sm font-medium shadow-[5px_5px_0px_#17181B] cursor-pointer"
                      >
                        Open my dashboard <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* RIGHT COLUMN: REAL-TIME LIVE CARD PREVIEW */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)] text-center">
                Live Preview · {selectedDesign.name} · {country}
              </p>
              <WalletPassPreview
                businessName={businessName || "Your Shop Name"}
                rewardTitle={rewardTitle}
                designStyle={selectedDesign.id}
                totalStamps={selectedDesign.stampsRequired}
                headerBg={headerBg}
                accentColor={accentColor}
                cardBg={cardBg}
                logoUrl={logoUrl}
                photoUrl={photoUrl}
                interactive
              />
            </div>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
