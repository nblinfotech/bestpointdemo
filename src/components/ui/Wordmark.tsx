import { cn } from "@/lib/cn";

/**
 * Proposed Best Point wordmark: signage-condensed letters where the "O" of
 * POINT becomes the signal-yellow point. Not an existing official logo.
 */
export function Wordmark({ className, tone = "ink" }: { className?: string; tone?: "ink" | "light" }) {
  return (
    <span
      dir="ltr"
      className={cn(
        "inline-flex items-baseline font-display font-extrabold uppercase leading-none tracking-[-0.01em]",
        tone === "light" ? "text-enamel" : "text-ink",
        className,
      )}
      style={{ fontVariationSettings: '"wght" 850' }}
    >
      <span aria-hidden>Best</span>
      <span className="w-[0.22em]" aria-hidden />
      <span aria-hidden>P</span>
      <span aria-hidden className="relative mx-[0.02em] inline-block h-[0.7em] w-[0.7em] translate-y-[0.02em] rounded-full bg-signal" />
      <span aria-hidden>int</span>
      <span className="sr-only">Best Point</span>
    </span>
  );
}
