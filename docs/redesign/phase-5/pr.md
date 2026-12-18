# Redesign phase 5: full-screen mobile menu and responsive pass

- Full-screen menu (mockup screen 6): large serif links with current-page highlight, staggered CSS reveal (no Framer Motion), call / directions / book buttons, opening hours, language switch. Focus trap, Escape closes, page scroll locked, focus returns to burger. Respects reduced motion.
- Menu and sticky action bar now apply below 1024px (was 768px): at 768 to 1023 the desktop nav wrapped and crowded the logo.
- About: team portraits two per row on phones with a "Bio" disclosure (mockup screen 6.3).
- Tech sheet page: no horizontal overflow on phones (was 499px wide at 320 to 414).
- Audit: no horizontal overflow on 15 pages at 320, 360, 375, 414, 600, 768, 820, 1024, 1280, 1536, 1920.
- axe: 0 violations on Home, About, tech sheet, Visit (en) at 1280 and 375, and on the open menu.
- Screenshots: `docs/redesign/phase-5/`.

New string: `about.people.more` (Βιογραφικό / Bio), English is mine, please review.
