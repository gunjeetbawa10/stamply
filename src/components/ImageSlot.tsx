import { Camera } from "lucide-react";

interface ImageSlotProps {
  label: string;
  caption?: string;
  aspect?: "16/10" | "4/3" | "4/5";
  dark?: boolean;
}

export function ImageSlot({
  label,
  caption,
  aspect = "4/3",
  dark = false,
}: ImageSlotProps) {
  const aspectClass =
    aspect === "16/10"
      ? "aspect-[16/10]"
      : aspect === "4/5"
      ? "aspect-[4/5]"
      : "aspect-[4/3]";

  return (
    <figure className="w-full">
      <div
        className={`${aspectClass} w-full border border-dashed flex flex-col items-center justify-center p-6 text-center ${
          dark
            ? "border-white/20 bg-white/[0.03] text-zinc-400"
            : "border-[var(--rule)] bg-[var(--surface)] text-[var(--ink-muted)]"
        }`}
      >
        <Camera className="w-5 h-5 mb-2.5 opacity-60" strokeWidth={1.5} />
        <p className="font-mono text-xs uppercase tracking-[0.1em]">{label}</p>
        <p className="text-xs mt-1 opacity-75">
          Photo slot — swap for real Preston shop photography
        </p>
      </div>
      {caption && (
        <figcaption
          className={`mt-2 text-xs font-mono ${
            dark ? "text-zinc-500" : "text-[var(--ink-muted)]"
          }`}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
