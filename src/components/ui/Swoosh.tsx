import { cn } from "@/lib/cn";

/**
 * The layered magenta/plum swoosh from the Best Point company profile,
 * used to close sections the way the profile closes its pages.
 */
export function Swoosh({
  className,
  flip = false,
  to = "#2e0a28",
}: {
  className?: string;
  /** Mirror vertically to sit at the top of a section. */
  flip?: boolean;
  /** Colour of the solid band, usually the next section's background. */
  to?: string;
}) {
  return (
    <svg
      viewBox="0 0 1440 200"
      preserveAspectRatio="none"
      aria-hidden
      className={cn("pointer-events-none block h-[clamp(4.5rem,10vw,9rem)] w-full", flip && "-scale-y-100", className)}
    >
      <path d="M0 120 C 300 30, 700 210, 1440 40 L1440 200 L0 200 Z" fill="#db349a" />
      <path d="M0 150 C 360 70, 820 215, 1440 92 L1440 200 L0 200 Z" fill="#ffffff" opacity="0.9" />
      <path d="M0 162 C 380 92, 860 220, 1440 112 L1440 200 L0 200 Z" fill="#8a2574" />
      <path d="M0 182 C 420 120, 900 230, 1440 140 L1440 200 L0 200 Z" fill={to} />
    </svg>
  );
}
