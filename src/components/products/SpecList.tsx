import type { Locale } from "@/config/site";
import type { Product, SpecKey } from "@/data/types";
import { t, type Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/cn";

export function SpecList({
  product,
  keys,
  locale,
  dict,
  tone = "light",
  className,
}: {
  product: Product;
  keys?: SpecKey[];
  locale: Locale;
  dict: Dictionary;
  tone?: "light" | "dark";
  className?: string;
}) {
  const specs = keys ? keys.map((k) => product.specs.find((s) => s.key === k)).filter((s) => s !== undefined) : product.specs;
  return (
    <dl className={cn("grid", className)}>
      {specs.map((s) => (
        <div
          key={s.key}
          className={cn(
            "grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-4 border-t py-2.5",
            tone === "dark" ? "border-enamel/15" : "border-[var(--line)]",
          )}
        >
          <dt className={tone === "dark" ? "text-enamel/60" : "text-steel"}>{dict.specs[s.key]}</dt>
          <dd className="tabular font-medium">{t(s.value, locale)}</dd>
        </div>
      ))}
    </dl>
  );
}
