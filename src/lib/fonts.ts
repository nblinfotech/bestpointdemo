import localFont from "next/font/local";

/**
 * Typefaces taken from the Best Point company profile:
 * Poppins for titles and headings, Mont for running text (Montserrat is the
 * open-licence equivalent used here), Readex Pro for Arabic.
 */
export const displayFont = localFont({
  src: [
    { path: "../fonts/poppins-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/poppins-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/poppins-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/poppins-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../fonts/poppins-latin-800-normal.woff2", weight: "800", style: "normal" },
  ],
  variable: "--nf-display",
  display: "swap",
  preload: true,
});

export const bodyFont = localFont({
  src: "../fonts/montserrat-latin-wght-normal.woff2",
  variable: "--nf-body",
  weight: "100 900",
  display: "swap",
  preload: true,
});

export const arabicFont = localFont({
  src: [
    { path: "../fonts/readex-pro-arabic-wght-normal.woff2", weight: "160 700", style: "normal" },
    { path: "../fonts/readex-pro-latin-wght-normal.woff2", weight: "160 700", style: "normal" },
  ],
  variable: "--nf-arabic",
  display: "swap",
  preload: false,
});
