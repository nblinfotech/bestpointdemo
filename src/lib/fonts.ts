import localFont from "next/font/local";

/** Signage-condensed display face for headlines and the wordmark. */
export const displayFont = localFont({
  src: "../fonts/big-shoulders-display-latin-wght-normal.woff2",
  variable: "--nf-display",
  weight: "100 900",
  display: "swap",
  preload: true,
});

/** Grotesque for reading text and interface. */
export const bodyFont = localFont({
  src: "../fonts/archivo-latin-wght-normal.woff2",
  variable: "--nf-body",
  weight: "100 900",
  display: "swap",
  preload: true,
});

/** Arabic (and matching Latin) for the RTL experience. */
export const arabicFont = localFont({
  src: [
    { path: "../fonts/readex-pro-arabic-wght-normal.woff2", weight: "160 700", style: "normal" },
    { path: "../fonts/readex-pro-latin-wght-normal.woff2", weight: "160 700", style: "normal" },
  ],
  variable: "--nf-arabic",
  display: "swap",
  preload: false,
});
