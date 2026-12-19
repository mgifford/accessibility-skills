# Clearwater Community Association — build notes

A small, responsive, offline-friendly website for a fictional community
organisation. Plain HTML, CSS and JavaScript; no framework, build step, package
manager, external font, CDN or network request.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Home page: hero, updates with category filters, help cards, accessibility callout, visit call to action |
| `about.html` | About the organisation, meeting times, accessibility commitments, print shortcut |
| `contact.html` | Contact form with checking and error summary, other contact methods, accessibility support |
| `styles.css` | All styles, including light/dark themes, responsive layout, forced-colors, reduced motion and print |
| `script.js` | Theme override and persistence, update filters, form checking, print button |
| `theme-init.js` | Tiny blocking script that applies a saved theme before first paint (avoids a flash) |
| `favicon.svg` | Local SVG favicon |
| `NOTES.md` | This file |

Open `index.html` directly in a browser or serve the folder with any static file
server. The site does not fetch anything at runtime, so it keeps working when
downloaded and opened from disk.

## What was built

- **Primary navigation** shared by all three pages, with `aria-current="page"`,
  a skip link, and a wrapping layout instead of a custom hamburger menu.
- **Theme switch** with three states: Match system (default), Light and Dark.
  The resolved theme is applied through `data-theme` plus the CSS
  `prefers-color-scheme` rules, so the device setting is respected even without
  JavaScript. A choice is saved in `localStorage`; if storage is blocked the
  page reports that the choice is session-only and stays usable.
- **Status messages** in a polite live region for theme changes and update
  filter results, plus a focused confirmation panel after the form is checked.
  There are no timer-based clear-and-reinsert workarounds.
- **Update filtering** with pressed-state buttons (`aria-pressed`), a visible
  result count and a live announcement. Without JavaScript the toolbar is hidden
  and all updates are shown.
- **Contact form** with visible labels and hints, autocomplete, required
  attributes, an error summary focused on submit, inline error text prefixed
  with "Error:", `aria-invalid`, and descriptions that include the error text.
  The demo is honest: submitting does not send or save personal data.
- **Buttons and icons**: primary/secondary buttons, filter buttons, print and
  "write another message" buttons; inline SVG icons that are decorative
  (`aria-hidden`) or, for the footer emblem, named with `<title>`/`<desc>`.
- **Content**: three pages of plain-language copy with a consistent heading
  order, semantic landmarks, dates marked up with `<time>`, and a `<dl>` for
  meeting facts.

## Accessibility decisions

Baseline is WCAG 2.2 Level AA, with low-risk enhancements beyond the minimum
where they did not require product or content decisions:

- All normal-size text in both themes measured at **7:1 or better** at build
  time (minimum measured: 7.44:1 light, 8.73:1 dark), exceeding the 4.5:1 AA
  minimum. Muted text, hints, badges and error text are included in that check.
- Input borders measure 4.83:1 (light) and 5.52:1 (dark) against the field
  background, above the 3:1 non-text minimum.
- Every interactive control has a **3 px focus outline plus a 2 px halo**, with
  outline colours of 7.4:1–11.4:1 against the adjacent background. The focus
  indicator is never removed; `:focus-visible` is used with a `:focus` fallback.
- Interactive targets are at least 44 × 44 CSS px except inline links in
  sentences, which are covered by the WCAG target-size inline exception.
- Colour is never the only signal: filter state also changes fill, weight and
  `aria-pressed`; errors include the word "Error:"; the current page is marked
  by weight, underline and background as well as `aria-current`; badges have
  text labels.
- `prefers-reduced-motion`, `prefers-color-scheme` and `forced-colors` are
  handled. In forced-colors mode controls gain system-colour borders and the
  pressed filter uses a double border rather than colour alone. The theme select
  is a native control, so its popup follows the active `color-scheme`.
- Print styles remove navigation, theme controls and action buttons, force
  black-on-white output, print every update even if a filter is active, and add
  mailto/tel details after contact links.
- Responsive, single-column reflow holds at 320 px with no horizontal scrolling;
  text-spacing overrides (1.5 line height, 0.12 em letter spacing, 0.16 em word
  spacing, 2 em paragraph spacing) caused no clipping or overflow.
- JavaScript is enhancement only: content, navigation, system-theme support and
  native form validation remain available without it, with a `mailto:` form
  fallback noted in the page.

## Testing performed

Local Chromium via Playwright against a temporary local static server:

- HTML checked with `tidy -qe` (no errors; warnings are for modern attributes
  such as `aria-current`, `focusable` and `inputmode` that tidy's HTML5 rules do
  not know, and for `<div>` grouping inside `<dl>`, which HTML5 permits).
- JavaScript checked with `node --check`.
- Scripted contrast audit of every visible text node on all three pages in both
  themes; no text under 7:1. Focus-ring, border and button contrast checked;
  no failures.
- Keyboard-only run: skip link appears on first Tab, moves focus to `main`;
  tab order follows the visual order; all buttons, filters, select and form
  controls reachable and operable; no keyboard traps.
- Theme: system light/dark, explicit overrides, persistence across pages and
  reloads, reset to system, and graceful handling when `localStorage` throws.
- Form: empty and partly-invalid submissions focus the error summary and list
  every error with working focus links; inline errors clear as fields are
  corrected; a valid submission shows and focuses the confirmation; "write
  another message" restores the form and focuses the first field.
- Update filters: mouse and keyboard activation, `aria-pressed` updates, visible
  count, live-region announcement, all items restored by "All".
- Reflow at 320 px, text-spacing overrides, forced-colors emulation, print
  emulation (system dark and saved dark), and a JavaScript-disabled context.
- Browser console: no errors or warnings; resource entries show only the local
  CSS, JS and favicon files.

## Limitations

- The contact form is a demonstration. It validates answers locally but does not
  send or store them; this is stated visibly on the page and in the confirmation.
  Without JavaScript it falls back to a `mailto:` form action, and a `<noscript>`
  note recommends email or phone instead.
- Content, people, address, email and phone number are fictional. The site makes
  no claim of full WCAG conformance for any other version of the pages.
- Testing was limited to Chromium (headless) with scripted checks. No screen
  reader, browser matrix, or real assistive-technology session was run in this
  environment, and no third-party accessibility scanner was available, so this
  is not a conformance audit.
- Theme preference storage is per browser; if storage is unavailable the choice
  lasts only for the current page view and the page says so.
- There is no `theme-color` browser-chrome hint, so the address bar or tab colour
  is not themed; only page content and native controls follow the theme.
