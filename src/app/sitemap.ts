import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getAllProducts } from "@/data/catalog";
import { locales } from "@/lib/i18n";

const pages = ["", "/products", "/servers", "/pos-systems", "/network-products", "/home-appliances", "/washing-machines", "/air-conditioners", "/laptops", "/printers", "/small-appliances", "/about", "/contact"];

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...pages, ...getAllProducts().map((p) => `/products/${p.slug}`)];
  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: `${site.url}/${locale}${path}`,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : path.startsWith("/products/") ? 0.6 : 0.8,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${site.url}/${l}${path}`])) },
    })),
  );
}
