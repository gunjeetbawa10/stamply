# MOTION.md — Stamply Motion System

All motion respects `prefers-reduced-motion: reduce`. Decorative animations are `aria-hidden`, and CSS fallbacks render final states immediately when reduced motion is enabled.

| Signature Moment | Implementation | Reduced Motion Fallback |
| :--- | :--- | :--- |
| **StampLand** | Postal-red stamp drops onto wallet pass with spring overshoot (`scale: 1.5 -> 1`, `rotate: -14° -> -4°`). | Instant opacity/scale end state. |
| **Scroll Morph Hero** | Desktop (`>= 1024px`) uses Framer Motion `useScroll` + `useTransform` on a sticky container (`Paper Card -> QR Poster -> Wallet Pass`). | Disabled on `< 1024px` (uses clean stacked 3-stage tap switcher). |
| **Marquee Band** | Continuous horizontal CSS/Framer marquee loop in Postal Red. | Static centered text row. |
| **Thermal Receipt Proof** | Hover lift (`y: -4, rotate: -1`) and `VERIFIED PR1 WEEKLY` seal. | Static card with no transform. |
| **Button Press** | `whileTap` compresses buttons slightly for tactile counter feel. | Static button press. |
| **Toast / Scanner Success** | Crisp `160ms` confirmation swap with Till Green (`#2F7D4F`). | Instant state change. |
