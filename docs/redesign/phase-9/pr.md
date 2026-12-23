# Phase 9: vineyards, experiences and team in the admin panel; new panel design

## What changed
- Vineyards, visit experiences and team are managed in the panel: create, edit, hide, reorder, delete.
- One content layer (`content-docs`, `content-server`, `content-admin`) replaces the wines-only one. The first save copies the bundled content to Firestore, so the "import" step is gone.
- Panel: sidebar (drawer on phones), overview with counts and a "to complete" list, one list and one editor design for every type, Greek and English side by side, sticky save bar, unsaved-changes warning, confirmation dialogs.
- Vineyard position is picked by clicking on the site's own map.
- Uploads are shrunk in the browser. Limit raised from 5MB to 25MB.
- Saving refreshes the public site at once (`/api/admin/revalidate`, owner token only). News and awards also refresh every 5 minutes instead of hourly.
- Fixed: clearing an optional field of an article (photo, English title) was never saved.
- Article dates are editable.
- Home altitudes, vineyard names and wine counts now follow the content.

## Tested
Production build in a separate copy, against local Firebase emulators with a throwaway account:
create, edit, publish, hide, reorder, upload, validation, unsaved-changes warning, fallback to Greek, first-save copy, public pages after each save. Non-owners and anonymous visitors get 403 on every write, on hidden documents and on uploads. axe (WCAG 2 A/AA): no violations in the panel at 1280 and 375.
Every panel screen at 320, 360, 414, 768 and phone landscape (740x360): no overflow, nothing clipped, touch targets at least 36px, no zoom on focus, map picker works by touch.

## Not tested
- Deleting an item, from the list or the editor.
- The live Firebase project, and real phones.

## Deploy order
1. `firebase deploy --only firestore:rules,storage`
2. Deploy the site

## TODO (owner)
- Taste profiles and alcohol for the wines, one photo per vineyard.
- Experience prices and durations, if they should be shown.
- "Vineyard walk" was removed from the bundled data: it was unconfirmed and never shown. Add it in the panel when confirmed.
- Image uploads on the live project need the Firebase Blaze plan.
