# Best Point Electronics Trading: showroom website

A bilingual (English / Arabic RTL) Next.js website for Best Point Electronics Trading, Naif Road, Dubai. It works as an interactive showroom: browse, search and filter products, then send a WhatsApp enquiry with the product already filled in.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000 (redirects to /en)
npm run build      # also regenerates product renders
npm start
```

Checks: `npm run typecheck`, `npm run lint`.

Set `NEXT_PUBLIC_SITE_URL` to the live domain before deploying. It is used for canonical URLs, Open Graph, the sitemap and structured data.

## Art direction: "Naif signboard"

| Token | Hex | Use |
| --- | --- | --- |
| Enamel | `#EEF0EC` | Base, like appliance enamel |
| Ink | `#0E1430` | Text and dark sections |
| Cobalt | `#2440F0` | Signboards, Dubai street-sign blue |
| Signal | `#FFD31A` | The "point": enquiry actions, hotspots |
| Steel | `#69728A` | Secondary text |

- Type: **Big Shoulders Display** (signage-condensed headlines and wordmark), **Archivo** (text), **Readex Pro** (Arabic). Self-hosted with `next/font/local`.
- Wordmark: the O of POINT is the yellow point. **This is a proposed identity, not an existing official logo.**

### Signature interactions
- **Shop shutter**: first visit opens with a roller shutter going up; page changes drop and lift it (`IntroShutter`, `RouteShutter`).
- **Find it by room**: an architectural section of an apartment that draws itself, with yellow points on each appliance (`RoomExplorer`).
- **X-ray lens**: a lens over a laptop and printer reveals a blueprint with the specification drawn on (`TechLens`).
- Category heroes each have their own idea. Washing machines: the drum turns as you scroll. Air conditioners: a thermostat cools the page down. Laptops: the lid opens with the title on screen. Printers: the page prints itself. Small appliances: a countertop line-up. Home appliances: an editorial index where the product follows the cursor.
- The featured products scroll sideways in a pinned gallery, and the department panels open like an accordion.

Motion respects `prefers-reduced-motion`. Lenis smooth scrolling is turned off for reduced motion and touch.

## Structure

```
src/
  app/[locale]/              routes: home, products, products/[slug], home-appliances,
                             washing-machines, air-conditioners, laptops, printers,
                             small-appliances, about, contact (+ sitemap, robots, icon)
  components/
    layout/                  Header, MenuOverlay, SearchPalette, MobileDock, Footer, WhatsAppFloat
    home/                    Hero, CategoryAccordion, FeaturedShowcase, RoomExplorer, TechLens, StoreSection
    categories/              CategoryPage + one hero per department
    products/                ProductListing, ProductCard, QuickView, CompareBar, ProductGallery, SpecList…
    motion/                  SmoothScroll, IntroShutter, RouteShutter
    ui/                      Wordmark, MagneticLink, WhatsAppIcon
  config/site.ts             business details, WhatsApp message builders, map links
  data/                      types.ts, products.ts (catalogue), catalog.ts (access layer)
  lib/                       i18n (en/ar dictionaries), seo, search, fonts
scripts/generate-renders.ts  builds the demonstration product renders into public/renders
```

## Replacing demonstration products

All 26 products in `src/data/products.ts` are **demonstration listings**. Model references start with `DEMO`, `verified: false`, `price: null`. They are labelled on the site as demo listings and never emitted as Product structured data.

To add real stock:
1. Edit or replace entries in `src/data/products.ts` (or swap `src/data/catalog.ts` for a CMS/API call; pages only use those functions).
2. Add real photos with `photos: [{ src, alt: { en, ar }, width, height }]`. They replace the generated renders automatically and go through Next.js image optimisation.
3. Set `verified: true` when details are confirmed. Set `price` only for confirmed prices; otherwise "Enquire for price" is shown.

Product images are currently generated SVG renders, not photographs. No photography or store images were available to this build.

## What is deliberately not on the site
No opening hours, ratings, reviews, statistics, warranties, delivery policies or prices. Add them to `config/site.ts` and the dictionaries only once the store confirms them. There is no store photography yet; the store section is typographic until photos are supplied.

## WhatsApp
`https://wa.me/971565464941` with contextual messages, for example:
"Hello Best Point Electronics Trading, I would like to enquire about LG Front Load Washer 9 kg – DEMO-WM-0901. Please share the price and availability." Arabic pages send the Arabic version.
