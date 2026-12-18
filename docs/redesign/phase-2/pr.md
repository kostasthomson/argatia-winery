# Redesign phases 1 + 2: foundations, wine pages, GEO layer

Branch `redesign/phase-2-wines-geo` is cut from `redesign/phase-1-foundations` (Phase 1 is not merged), so this one PR into `development` covers both phases. Phase 1 details: see the Phase 1 body.

## What changed in Phase 2
- `wines.json` restructured to the five wines; unknown values are `null`.
- Localized routes `/el/krasia/[slug]` and `/en/wines/[slug]` plus printable `/sheet`; old URLs redirect (308, Next's permanent form of 301).
- Wine page follows mockup screen 3 (breadcrumbs, answer-first text, bottle + lifestyle photo, pairing, profile bars hidden when null, spec `<dl>`, FAQ, related wines).
- Wine cards are whole-card links; pairing finder and quick-facts band on Home.
- JSON-LD: Product (no offers), BreadcrumbList, FAQPage (only where an FAQ is visible), Person.
- `/llms.txt`, `/llms-full.txt`; `robots.txt` groups for GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended (`/admin`, `/api` stay disallowed); sitemap lists wine pages.
- `src/app/layout.tsx` removed; site and admin each have their own root layout so public pages render statically.

## Verified
`npm run build` and `npm run lint` pass; 10 wine pages + sheets prerendered; `/llms.txt` 200. Not run: Google Rich Results Test (Product without offers may warn).

## Screenshots
`docs/redesign/phase-2/` (desktop 1280, mobile 375, with mockup screens).

## TODO for owner / winemaker
- Taste profile values (all wines)
- ABV, serving temperature, vintage; ageing for Νάουσα and Χωρίς
- Vineyards per wine (Νάουσα "Κράσνα / Λάκκα" unconfirmed)
- FAQs for the four wines without one
- Bottle counts other than ΝεΥμα (650)
- Lifestyle photos for four wines; higher-res bottle shots (current ~400 px tall)
- Where to buy (button links to contact)
- Whether ΝεΥμα is in the range
- Instagram handle

## English strings to review
All new `messages/en.json` text, wine answers/FAQ, slugs `choris-rose` and `haroula-red`.

## Naming deviation
Data uses `answer_*` / `blurb_*` instead of `description_*`.
