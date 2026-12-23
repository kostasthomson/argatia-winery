# Phase 8: wines managed in the admin panel

## What changed
- Wines live in Firestore (`wines/{id}`); public pages read them on the server (ISR, 5 min) and fall back to the bundled `src/data/wines.json` when Firestore is empty or unreadable.
- `/admin/wines`: list, publish toggle, delete, one-time "import current wines"; new/edit form covering names, slugs, texts (el/en), pairing tags, vineyards, technical facts, taste profile sliders, bottle + lifestyle photos (upload or URL), per-wine FAQ.
- Wine pages, tech sheets, sitemap and llms files are built from the same source; new slugs render on demand.
- Admin served from a subdomain: `admin.<domain>/x` is rewritten to `/admin/x` (noindex); `/admin` on the main domain redirects there; localhost and previews keep `/admin`. Override with `NEXT_PUBLIC_ADMIN_HOST`.
- `firestore.rules` (wines) and `storage.rules` (wine-images) updated.

## Owner / deploy steps
1. `firebase deploy --only firestore:rules,storage`
2. Add `admin.<domain>` to the Vercel project.
3. Firebase console → Authentication → Settings → Authorized domains: add `admin.<domain>`.
4. Sign in at the admin subdomain, open Wines, click "Import current wines" once.
5. Image upload needs the Blaze plan (same as news images); pasting an image URL or `/images/...` path works without it.

## Verified
Lint, tsc; public wine pages, sitemap, llms files return 200 and show the bundled catalogue (rules not deployed yet, so the fallback is active); admin routes redirect to login; admin host rewrite, noindex header and main-domain redirect checked with curl.
Not verified: the admin screens after sign-in (needs the owner login), real Firestore reads/writes, production build.

## Not yet admin-managed
Vineyards, visit experiences, team/milestones, Home FAQ.

## Deploy commands (run by the owner / developer account)
```powershell
npm install -g firebase-tools vercel
firebase login
firebase deploy --only firestore:rules,storage
vercel login
vercel link
vercel domains add admin.argatia.gr
```
Firebase console → Authentication → Settings → Authorized domains → Add domain → `admin.argatia.gr`.
