# Redesign phase 6: native form controls

Global styles in `globals.css` for `select`, `date`, `time` inputs and checkboxes (covers public forms and admin):
- appearance reset so iOS/Android render the same box as desktop; custom gold chevron on selects
- 16px text (no iOS zoom on focus), equal 46px height for date and select, no overflow at 320px
- gold focus ring, calendar icon tap padding, checkbox/radio rows at least 44px tall
- booking form: date picker gets `lang`, and "today" uses local time instead of UTC (could block the current day in Greece)

The date picker popup and option list are drawn by the browser/OS and keep the user's own locale; they cannot be styled further without a custom component.
Screenshots: `docs/redesign/phase-6/`.
