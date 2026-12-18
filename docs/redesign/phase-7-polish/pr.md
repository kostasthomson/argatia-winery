# Polish phase

Fixes from the dev-site review.

- Fonts: font variables moved to `<html>`; `@theme` no longer self-references. Noto Sans / Noto Serif Display now load.
- Home: founders photo + "Αργατία" footnote tooltip, terroir photo beside solid panel (no text over photo), visit band, FAQ with FAQPage schema (only owner-confirmed answers).
- News: read on the server (in HTML for crawlers); broken remote image falls back to winery photo; "Άρθρο" badge hidden (default category).
- Footer white logo; wine grid 5 across / 3+2 centred; distinct Wines and News heroes; duplicate sr-only headings removed; scroll-padding-top; darker hero top gradient; header colour no longer lags scroll; EL|EN 44px target; labels ≥12.5px; welcome text left-aligned on phones.

## TODO / owner
- FAQ "where to buy" answer (shown only outside production).
- Instagram handle.
- Firebase Storage 402 (Blaze plan) and the "Δοκιμαστικό Άρθρο 2" test post: delete in admin.
- A news item has English text in `title_el`: fix in admin.
- English strings written by me (home.story, terroir, visit, faq) need review.
