# Best Point Electronics Trading: showroom website

A bilingual (English / Arabic RTL) Next.js website for Best Point Electronics Trading LLC, Sheikh Amna Building, Shop No. 1, opposite Al Hashemi Hotel, Al Sabkha Road, Deira, Dubai. It works as an interactive showroom: browse, search and filter products, then send a WhatsApp enquiry with the product already filled in.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000 (redirects to /en)
npm run build      # also regenerates product renders
npm start
```

Checks: `npm run typecheck`, `npm run lint`.

Set `NEXT_PUBLIC_SITE_URL` to the live domain before deploying.

## Database and admin panel

The admin panel (`/admin`) saves to **MySQL** (GoDaddy cPanel). The site content is one JSON document in the `bp_kv` table; uploaded photos are stored in `bp_media` and served from `/media/<hash>.<ext>`. Both tables are created automatically on first use.

- The panel loads and saves through `/api/admin/content` (sign-in required); the public pages read `/api/content`, which leaves out enquiries and the activity log.
- Sign-in is checked on the server; the session is an HTTP-only signed cookie. Changing the password signs out every other device.
- Saves carry a version number, so two devices editing at once cannot silently overwrite each other.

Set these on the server (cPanel > Setup Node.js App > Environment variables), see `.env.example`: `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST` (or `DB_SOCKET`), `SESSION_SECRET` (32+ random characters) and `ADMIN_INITIAL_PASSWORD`. Without the database settings the public site still works with its built-in content.

## Theme: follows the Best Point company profile

The look, fonts and content come from the company profile PDF (the Mustaqim partnership page is intentionally not used).

| Token | Hex | Source in the profile |
| --- | --- | --- |
| Plum | `#8A2574` | Page backgrounds (Our products, Services, Why choose) |
| Plum deep | `#70005C` | Dark swoosh band |
| Magenta | `#DB349A` | Swoosh highlight |
| Orchid | `#A71580` | The "b" of the logo |
| Leaf | `#01953F` | The "p" of the logo; WhatsApp and enquiry buttons use `#017A34` for text contrast |
| Ink | `#2E0A28` | Text and dark sections |

- **Fonts**: **Poppins** for titles and headings (as in the profile), **Montserrat** for running text (open-licence match for the profile's Mont), **Readex Pro** for Arabic. Self-hosted via `next/font/local`.
- **Logo**: the real "bp" mark, vector-traced from the profile (`public/brand/bp-mark.svg`, `src/components/ui/logo-paths.ts`), set with "Best point" in Poppins.
- **Swoosh**: the profile's layered magenta/plum wave closes sections (`src/components/ui/Swoosh.tsx`).
- **Photo**: the Dubai skyline from the profile cover is used on the About page (`public/brand/dubai-skyline.jpg`).

### Content from the profile
- Departments: laptops & desktops, printers, servers, POS systems, network products (with the profile's brand lists), plus the home appliance departments from the website brief.
- Overview, About us, Services, Why choose Best Point, and Export markets (Middle East and Africa), in English and Arabic (`src/lib/i18n`, `src/data/company.ts`).
- Address, phones, email and the LLC name from the profile's contact page (`src/config/site.ts`).

### Signature interactions
- Shop shutter page transitions in plum; room explorer with Office and Shop counter rooms; X-ray lens over laptop and printer; export markets as a Dubai departures board; server cabinet with working drive lights; POS receipt; animated network map.
- Category heroes: washing drum turns on scroll, thermostat for air conditioners, laptop lid opens, printer prints the page, small-appliance countertop, editorial index for home appliances.

Motion respects `prefers-reduced-motion`.

motion`. Lenis smooth scrolling is turned off for reduced motion and touch.

## Structure

```
src/
  app/[locale]/              routes: home, products, products/[slug], laptops, printers, servers,
                             pos-systems, network-products, home-appliances, washing-machines,
                             air-conditioners, small-appliances, about, contact (+ sitemap, robots, icon)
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

All 38 products in `src/data/products.ts` are **demonstration listings**. Model references start with `DEMO`, `verified: false`, `price: null`. They are labelled on the site as demo listings and never emitted as Product structured data.

To add real stock:
1. Edit or replace entries in `src/data/products.ts` (or swap `src/data/catalog.ts` for a CMS/API call; pages only use those functions).
2. Add real photos with `photos: [{ src, alt: { en, ar }, width, height }]`. They replace the generated renders automatically and go through Next.js image optimisation.
3. Set `verified: true` when details are confirmed. Set `price` only for confirmed prices; otherwise "Enquire for price" is shown.

Product images are currently generated SVG renders, not photographs. No photography or store images were available to this build.

## What is deliberately not on the site
No opening hours, ratings, reviews, statistics, warranties, delivery policies or prices. Add them only once the store confirms them. There is no photography of the shop itself yet.

## WhatsApp
`https://wa.me/971565464941` with contextual messages, for example:
"Hello Best Point Electronics Trading, I would like to enquire about LG Front Load Washer 9 kg – DEMO-WM-0901. Please share the price and availability." Arabic pages send the Arabic version.
