# Redesign phase 4: news model, newsletter, seasonal hero, Speed Insights, owner guide

Base: `redesign/phase-3-visit-terroir` (phases 1 to 3 not merged yet).

## What changed
- **News model**: `category` (award | harvest | event | article, shown as Βράβευση / Τρύγος / Εκδήλωση / Άρθρο) and `slug` on articles and in the admin form (auto-generated from the title with Greek transliteration, uniqueness checked, editable).
- **URLs**: `/el/news/[slug]`. Old id URLs and any non-canonical key redirect permanently (308) to the slug URL. Articles without a slug keep working under their id.
- **Home** strip is now "Νέα & διακρίσεις": featured first, then latest, with category badges, plus links to all news and awards.
- **/news** has category filter chips; **/awards** (`/el/diakriseis`) lists the award category.
- **Newsletter**: footer form (honeypot, rate limit), double opt-in email via Resend, subscribers stored in Firestore `subscribers` through firebase-admin (server only, so the collection stays closed to browsers). Confirm/unsubscribe links land on localized result pages.
- **Privacy policy** page `/el/politiki-aporritou`, `/en/privacy`, linked from the footer and the newsletter form.
- **Seasonal hero**: `/admin/settings` lets the owner pick one of three bundled photos or upload one (with alt text). Stored in Firestore `settings/home`; Home reads it on the server and revalidates every 5 minutes.
- **Vercel Speed Insights** (`@vercel/speed-insights`, renders only when running on Vercel).
- **docs/OWNER.md**: owner guide in Greek.
- Refactor: Resend call moved to `src/lib/mail.ts`, shared by contact and newsletter.

## Verified
- `npm run build`, `npm run lint` pass.
- Lighthouse (mobile, production build, localhost): performance / accessibility / best-practices / SEO
  - Home el 95 / 100 / 100 / 92, Home en 98 / 100 / 100 / 92
  - Wine page 100 / 100 / 100 / 92
  - Visit 93 / 100 / 100 / 92
  - News 97 / 100 / 96 / 92, Awards 98 / 100 / 100 / 92
  SEO 92 everywhere is only the canonical pointing at argatia.gr on localhost. News best-practices 96 is a 402 from Firebase Storage (see below).
- axe-core: 0 violations on Home, News (el/en), Awards, Privacy, newsletter result page at 1280 and 375.
- `/api/news` reads real Firestore (2 existing articles show as category "article"); category filter and bad-token newsletter links behave.
- Newsletter API: invalid email 422, honeypot fake success, prod without credentials 503, dev dry run.
- NOT tested: real Firestore writes (new articles with slug/category, subscribers, settings/home) and a real Resend send, because that means writing to the owner's live project. The slug redirect branch is therefore only compiled, not exercised against live data.

## Needed before this works in production
1. **Deploy rules**: `firebase deploy --only firestore:rules` (new `settings` rule: public read of `home`, owner write; `subscribers` stays closed).
2. **Env (Vercel)**: `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, optional `CONTACT_FROM_EMAIL` (verified domain), plus for the newsletter `FIREBASE_ADMIN_CLIENT_EMAIL`, `FIREBASE_ADMIN_PRIVATE_KEY` (and optionally `FIREBASE_ADMIN_PROJECT_ID`). Placeholders in `.env.example`.
3. Enable Speed Insights in the Vercel project.

## Flags / decisions to review
- **New server dependency `firebase-admin`**: needed so subscribers can be stored without opening Firestore rules to the public. It is server-only (not in the browser bundle). `@vercel/speed-insights` is pinned to v1 because v2 has a peer-dependency conflict with this repo's TypeScript.
- **Firebase Storage returns 402 (Payment Required)** for the existing article image `news-images/…upscaled_logo.jpeg`: the project's storage needs the Blaze plan or the image is broken on the live site (pre-existing, not caused by this PR).
- **Privacy policy text is a draft** written from what the site actually does; retention periods are generic. Needs review by the owner's accountant or lawyer.
- The confirmation email's default sender `onboarding@resend.dev` only delivers to the Resend account owner; a verified domain is needed for real subscribers.
- Category filter runs in memory over the latest 50 published articles (avoids a composite Firestore index). Fine for this volume.
- Changing a slug later breaks links with the old slug (id links still redirect). Not tracked in a history.
- Awards page is empty until the owner publishes an article with category Βράβευση; its empty state says so.

## TODO for owner
- Resend / Firebase admin values; deploy rules.
- Review the privacy policy; set retention periods.
- Real awards to publish.
- English translations of all new strings (`news.categories/filter`, `awards`, `footer.newsletter`, `newsletter`, `privacy`, `home.news`).
- Seasonal hero photos beyond the three bundled ones.
