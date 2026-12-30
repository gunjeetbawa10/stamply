"use client";

import { motion, useReducedMotion } from "framer-motion";

export function PrestonHighStreetArt({
  caption = "Fishergate & PR1 Independent Shops · Preston, Lancashire",
}: {
  caption?: string;
}) {
  const reduced = useReducedMotion();

  return (
    <figure className="w-full">
      <div className="relative bg-[var(--surface)] border-2 border-[var(--ink)] p-4 sm:p-5 shadow-[10px_10px_0px_#17181B] overflow-hidden">
        {/* Corner postal stamp badge */}
        <motion.div
          initial={reduced ? { rotate: 10 } : { rotate: -6, scale: 0.92 }}
          whileInView={{ rotate: 10, scale: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="absolute top-3 right-3 sm:top-5 sm:right-5 z-10 w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-[var(--accent)] bg-[var(--paper)]/95 flex flex-col items-center justify-center font-mono text-[8px] sm:text-[9px] uppercase font-bold text-[var(--accent)] leading-tight shadow-sm"
        >
          <span>FISHERGATE</span>
          <span className="text-[11px] sm:text-[13px] tracking-wider">PR1</span>
          <span>PILOT</span>
        </motion.div>

        <svg
          viewBox="0 0 640 440"
          className="w-full h-auto block border border-[var(--ink)] bg-[#EFE7DA]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Editorial illustration of Preston Fishergate independent coffee shop, bakery, and barber high street"
        >
          {/* Subtle sky ruled lines */}
          <line x1="0" y1="48" x2="640" y2="48" stroke="#DDD6C8" strokeWidth="1" />
          <line x1="0" y1="92" x2="640" y2="92" stroke="#DDD6C8" strokeWidth="1" />
          <line x1="0" y1="136" x2="640" y2="136" stroke="#DDD6C8" strokeWidth="1" />

          {/* Sun / Stamp Moon */}
          <circle cx="96" cy="76" r="28" fill="#D9432F" />
          <circle cx="96" cy="76" r="35" stroke="#D9432F" strokeWidth="1.5" strokeDasharray="4 4" />

          {/* Distant Preston spire silhouette */}
          <path d="M510 175 L524 66 L538 175 Z" fill="#DDD6C8" stroke="#17181B" strokeWidth="1.5" />
          <rect x="502" y="175" width="44" height="55" fill="#DDD6C8" stroke="#17181B" strokeWidth="1.5" />

          {/* LEFT SHOP: BAKERY ("CRUMB") */}
          <rect x="28" y="156" width="164" height="214" fill="#FBF8F2" stroke="#17181B" strokeWidth="2.5" />
          {/* Upper Victorian arched windows */}
          <path d="M54 216 V186 A16 16 0 0 1 86 186 V216 Z" fill="#EFE7DA" stroke="#17181B" strokeWidth="2" />
          <path d="M134 216 V186 A16 16 0 0 1 166 186 V216 Z" fill="#EFE7DA" stroke="#17181B" strokeWidth="2" />
          {/* Signboard */}
          <rect x="34" y="232" width="152" height="26" fill="#17181B" />
          <text x="110" y="249" textAnchor="middle" fill="#F4EFE6" fontSize="11" fontFamily="monospace" letterSpacing="3">
            VELVET CRUMB
          </text>
          {/* Awning */}
          <path d="M32 258 H188 L194 282 H26 Z" fill="#2F7D4F" stroke="#17181B" strokeWidth="2" />
          <line x1="60" y1="258" x2="56" y2="282" stroke="#F4EFE6" strokeWidth="2.5" />
          <line x1="92" y1="258" x2="90" y2="282" stroke="#F4EFE6" strokeWidth="2.5" />
          <line x1="126" y1="258" x2="128" y2="282" stroke="#F4EFE6" strokeWidth="2.5" />
          <line x1="158" y1="258" x2="162" y2="282" stroke="#F4EFE6" strokeWidth="2.5" />
          {/* Shop window & door */}
          <rect x="44" y="294" width="76" height="62" fill="#F4EFE6" stroke="#17181B" strokeWidth="2" />
          <circle cx="70" cy="336" r="9" fill="#D9432F" fillOpacity="0.25" stroke="#17181B" strokeWidth="1.5" />
          <circle cx="94" cy="336" r="9" fill="#D9432F" fillOpacity="0.25" stroke="#17181B" strokeWidth="1.5" />
          <rect x="132" y="294" width="44" height="76" fill="#17181B" />
          <rect x="140" y="302" width="28" height="34" fill="#FBF8F2" />

          {/* CENTER HERO SHOP: AMBER ROAST COFFEE */}
          <rect x="192" y="118" width="248" height="252" fill="#FBF8F2" stroke="#17181B" strokeWidth="3" />
          {/* Decorative cornice */}
          <rect x="184" y="108" width="264" height="14" fill="#17181B" />
          {/* Upper floor tall windows */}
          <rect x="218" y="142" width="44" height="62" fill="#EFE7DA" stroke="#17181B" strokeWidth="2" />
          <line x1="240" y1="142" x2="240" y2="204" stroke="#17181B" strokeWidth="1.5" />
          <line x1="218" y1="173" x2="262" y2="173" stroke="#17181B" strokeWidth="1.5" />

          <rect x="294" y="142" width="44" height="62" fill="#EFE7DA" stroke="#17181B" strokeWidth="2" />
          <line x1="316" y1="142" x2="316" y2="204" stroke="#17181B" strokeWidth="1.5" />
          <line x1="294" y1="173" x2="338" y2="173" stroke="#17181B" strokeWidth="1.5" />

          <rect x="370" y="142" width="44" height="62" fill="#EFE7DA" stroke="#17181B" strokeWidth="2" />
          <line x1="392" y1="142" x2="392" y2="204" stroke="#17181B" strokeWidth="1.5" />
          <line x1="370" y1="173" x2="414" y2="173" stroke="#17181B" strokeWidth="1.5" />

          {/* Main café fascia sign */}
          <rect x="200" y="218" width="232" height="34" fill="#17181B" />
          <text x="316" y="240" textAnchor="middle" fill="#F4EFE6" fontSize="14" fontFamily="monospace" fontWeight="bold" letterSpacing="3">
            AMBER ROAST · PR1
          </text>

          {/* Postal-Red striped café awning */}
          <path d="M196 252 H436 L444 282 H188 Z" fill="#D9432F" stroke="#17181B" strokeWidth="2.5" />
          {[226, 262, 298, 334, 370, 406].map((x) => (
            <line key={x} x1={x} y1="252" x2={x} y2="282" stroke="#FBF8F2" strokeWidth="4" />
          ))}

          {/* Wide café window with steaming cup & QR stand */}
          <rect x="208" y="294" width="144" height="64" fill="#F4EFE6" stroke="#17181B" strokeWidth="2.5" />
          {/* Counter line */}
          <line x1="208" y1="342" x2="352" y2="342" stroke="#17181B" strokeWidth="2" />
          {/* Ceramic coffee cup in window */}
          <path d="M236 322 H262 V336 C262 340 258 342 249 342 C240 342 236 340 236 336 Z" fill="#17181B" />
          <path d="M262 325 H267 C269 325 270 327 270 329 C270 331 269 333 267 333 H262" stroke="#17181B" strokeWidth="2" />
          <path d="M244 316 C242 311 248 308 246 303" stroke="#D9432F" strokeWidth="2" strokeLinecap="round" />
          <path d="M254 316 C252 311 258 308 256 303" stroke="#D9432F" strokeWidth="2" strokeLinecap="round" />
          {/* Mini QR counter stand inside window */}
          <rect x="302" y="314" width="24" height="28" fill="#FBF8F2" stroke="#17181B" strokeWidth="2" />
          <rect x="307" y="319" width="14" height="14" fill="#17181B" />
          <rect x="310" y="322" width="4" height="4" fill="#FBF8F2" />
          <rect x="315" y="327" width="3" height="3" fill="#D9432F" />

          {/* Café front door */}
          <rect x="364" y="294" width="54" height="76" fill="#17181B" />
          <rect x="373" y="303" width="36" height="36" fill="#FBF8F2" />
          <circle cx="408" cy="348" r="3" fill="#D9432F" />

          {/* RIGHT SHOP: BARBERS */}
          <rect x="440" y="168" width="172" height="202" fill="#FBF8F2" stroke="#17181B" strokeWidth="2.5" />
          <rect x="464" y="190" width="48" height="40" fill="#EFE7DA" stroke="#17181B" strokeWidth="2" />
          <rect x="536" y="190" width="48" height="40" fill="#EFE7DA" stroke="#17181B" strokeWidth="2" />
          <rect x="448" y="242" width="156" height="24" fill="#17181B" />
          <text x="526" y="258" textAnchor="middle" fill="#F4EFE6" fontSize="10" fontFamily="monospace" letterSpacing="2.5">
            NORTH ST BARBERS
          </text>
          {/* Classic barber pole */}
          <rect x="454" y="280" width="12" height="46" rx="6" fill="#FBF8F2" stroke="#17181B" strokeWidth="2" />
          <line x1="454" y1="292" x2="466" y2="286" stroke="#D9432F" strokeWidth="3" />
          <line x1="454" y1="306" x2="466" y2="300" stroke="#17181B" strokeWidth="3" />
          <line x1="454" y1="320" x2="466" y2="314" stroke="#D9432F" strokeWidth="3" />
          {/* Barber window */}
          <rect x="478" y="284" width="118" height="68" fill="#F4EFE6" stroke="#17181B" strokeWidth="2" />
          <line x1="537" y1="284" x2="537" y2="352" stroke="#17181B" strokeWidth="1.5" />

          {/* Pavement & Cobblestones */}
          <rect x="0" y="370" width="640" height="70" fill="#17181B" />
          <line x1="0" y1="378" x2="640" y2="378" stroke="#F4EFE6" strokeWidth="1.5" strokeDasharray="16 12" strokeOpacity="0.35" />

          {/* Sidewalk A-Board outside café */}
          <path d="M164 388 L174 348 L194 348 L204 388 Z" fill="#FBF8F2" stroke="#17181B" strokeWidth="2" />
          <rect x="174" y="356" width="20" height="16" fill="#D9432F" />

          {/* Bottom street caption bar */}
          <text x="320" y="416" textAnchor="middle" fill="#F4EFE6" fontSize="11" fontFamily="monospace" letterSpacing="3">
            FISHERGATE · PRESTON HIGH STREET · ONE SHARED LOCAL CARD
          </text>
        </svg>
      </div>
      <figcaption className="mt-3 flex items-center justify-between font-mono text-[11px] text-[var(--ink-muted)]">
        <span>{caption}</span>
        <span className="text-[var(--accent)]">PR1 · UK</span>
      </figcaption>
    </figure>
  );
}
