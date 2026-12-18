# Redesign phase 3: winery, vineyards, visit, booking form

Base: `redesign/phase-2-wines-geo` (phases 1 and 2 are not merged yet).

## What changed
- **Winery page** (mockup screen 2): intro + photo, timeline, founder quote, "Τι σημαίνει Αργατία", four people cards (4:5 photos, bios from ΑΝΘΡΩΠΟΙ.docx, Person schema kept).
- **Vineyards page** (screen 4): text on a solid panel beside the aerial photo; inline-SVG schematic map (Tab / Enter / Space, chips mirror the selection, `#krasna #lakka #xerolakos` open the parcel); one anchored article per parcel with a photo slot; `Place` schema per parcel.
- **Visit page** `/el/episkepsi`, `/en/visit` (screen 5): hours and phones from `site.ts`, experience cards, request form whose chips (visit / trade / general) change the fields, click-to-load map. Header, footer, sitemap and llms.txt link to it.
- **Form API** `/api/contact`: sends through Resend (plain REST call, no SDK). Keeps the 5/hour rate limit, adds a honeypot (`website`), HTML-escapes the body, strips line breaks from the subject. Used by the visit form and the contact form. Contact page map is now click-to-load too.
- **Mobile action bar**: Call / Directions / Visit, appears after ~60% of a screen of scrolling, hidden (and `inert`) while a form field is focused.

## Verified
- `npm run build`, `npm run lint` pass.
- axe-core (wcag2a/aa, 2.1 a/aa, best-practice): 0 violations on home, winery (el/en), vineyards, visit (el/en), contact, wines, at 1280 and 375.
- Map: 0 requests to Google before the click, 12 after.
- Form end to end against a local mock of the Resend API: one email sent with the expected `from`, `to`, `reply_to`, subject and escaped body; honeypot submissions get a fake success and send nothing; validation errors show.
- NOT tested: a real Resend key (needs the owner's values, see below).

## Needed from the owner (env, not committed)
`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, optional `CONTACT_FROM_EMAIL` (must be on a Resend-verified domain; default `onboarding@resend.dev` only delivers to the Resend account owner). Placeholders added to `.env.example`. Without them production returns 503 and dev logs a dry run.

## TODO left for the owner
- Timeline conflicts, hidden until confirmed (`src/data/timeline.json`): first vineyards 1999 (ΙΣΤΟΡΙΑ.docx) vs 2000 (argatia.docx); hand-over 2018 (mockup) vs 2025 (ΑΝΘΡΩΠΟΙ.docx).
- Experiences (`src/data/experiences.json`): duration and price of the tour & tasting; whether the "vineyard walk" exists (card hidden until confirmed).
- One photo per parcel (`vineyards.json` → `photo`); slots show "coming soon".
- "Wines from here" per parcel: needs the winemaker's vineyard-to-wine mapping (`wines.json` → `vineyardIds`), not shown.
- Vineyard `coordinates` in `vineyards.json` look approximate and feed the `Place` schema: verify.
- Schematic map positions are approximate (as in the mockup).
- Real Resend values and a sender domain.

## English strings to review
All new `en.json` text under `about.hero/timeline/quote/people`, `vineyards.hero/map/photoSlot`, `visit.*`, `actionBar.*`. Short bios are translated from the Greek.

## Notes
- Removed the old emoji "philosophy" pillars and the placeholder team cards from the winery page (not in the mockup).
- `about.history` / `about.philosophy` messages removed; `about.team.*` (full bios) kept for schema.
- Screenshots next to mockups: `docs/redesign/phase-3/`.
