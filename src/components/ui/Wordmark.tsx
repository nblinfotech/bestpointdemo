import { cn } from "@/lib/cn";
import { markB, markP, markViewBox } from "./logo-paths";

/** The Best Point "bp" mark: purple b, green p, as in the company profile. */
export function BpMark({ className, tone = "ink" }: { className?: string; tone?: "ink" | "light" }) {
  return (
    <svg viewBox={markViewBox} className={className} aria-hidden focusable="false">
      <path fill={tone === "light" ? "#E879C8" : "#A71580"} fillRule="evenodd" d={markB} />
      <path fill={tone === "light" ? "#3DCB73" : "#01953F"} fillRule="evenodd" d={markP} />
    </svg>
  );
}

/** Logo lock-up: mark + "Best point" set in Poppins, as on the profile cover. */
export function Wordmark({
  className,
  tone = "ink",
  tagline,
}: {
  className?: string;
  tone?: "ink" | "light";
  tagline?: string;
}) {
  return (
    <span dir="ltr" className={cn("inline-flex items-center gap-[0.28em] leading-none", className)}>
      <BpMark tone={tone} className="h-[1.35em] w-auto shrink-0" />
      <span className="flex flex-col">
        <span
          className={cn(
            "font-display font-semibold tracking-[-0.02em]",
            tone === "light" ? "text-white" : "text-[#A71580]",
          )}
        >
          Best point
        </span>
        {tagline && (
          <span className={cn("mt-[0.3em] font-sans text-[0.32em] font-medium tracking-normal", tone === "light" ? "text-white/75" : "text-ink/65")}>
            {tagline}
          </span>
        )}
      </span>
    </span>
  );
}
