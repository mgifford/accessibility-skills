# Maplewood Community Garden — build notes

A small, theme-aware static website for a fictional community organization. Plain HTML, CSS
and JavaScript only: no framework, build step, package manager or network dependency. The
entry point is `index.html`.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Home page: primary navigation, hero with buttons, what the garden offers, upcoming events rendered from local sample data |
| `about.html` | Information page: mission, what we do, how we work, visiting details, quick facts and an FAQ built with native `<details>` |
| `contact.html` | Contact form plus email, phone, address and hours |
| `assets/styles.css` | Light/dark theme tokens, responsive layout, components, focus, reduced-motion, forced-colors and print styles |
| `assets/data.js` | Local sample data: organization details and three events |
| `assets/script.js` | Theme switching and persistence, event rendering, contact-form validation and status messages |
| `NOTES.md` | This file |

## Behaviour

- **Navigation:** a `<nav>` with `aria-label="Primary"` on every page. The current page is
  marked with `aria-current="page"` and styled as well as announced.
- **Theme switching:** a "Dark mode" toggle in the header. The first visit follows the
  operating-system `prefers-color-scheme` setting; the choice is stored in `localStorage`
  and survives page changes and reloads. Until someone chooses a theme, system preference
  changes are followed live.
- **Status messages:** the contact form uses an empty live region (`role="status"`) for
  success and error summaries. Invalid fields get inline messages, `aria-invalid="true"`,
  and `aria-describedby` links to the error text; focus moves to the first invalid field.
- **Buttons and icons:** inline SVG icons are decorative (`aria-hidden="true"`) and always
  sit next to visible text. Buttons are at least 44 px tall.
- **Responsive:** fluid type, wrapping header, single-column layout on small screens,
  cards that reflow into columns on wider screens. Checked down to 320 px wide.
- **Offline:** all paths are relative, fonts are the system stack, and there are no
  external requests. The site works when the folder is opened directly from disk.

## Accessibility decisions

This was a baseline run with no supplied accessibility guidance, so these are my own
judgement calls:

- Skip link, one `<h1>` per page, logical heading order, and `header` / `nav` / `main` /
  `footer` landmarks.
- Visible `:focus-visible` outlines that work on both themes, with a
  `forced-colors: active` override.
- Every form control has a visible `<label>`; the email field uses `autocomplete="email"`;
  the optional newsletter checkbox is labelled "(optional)".
- Text and UI colours were checked in both themes; the sampled text, link and button pairs
  measure at least 7.4:1 (WCAG AA needs 4.5:1 for body text).
- `prefers-reduced-motion` disables transitions and smooth scrolling; print styles remove
  navigation controls and footer links; forced-colors mode keeps control borders visible.
- The form falls back to native browser validation when JavaScript is unavailable, and a
  `<noscript>` message gives email and phone alternatives. The event list also has a
  no-JavaScript fallback note.

## Verification performed

- Rendered each page in headless Chromium from a `file://` URL (no server, no network).
- Ran a temporary browser harness with 42 assertions: theme switch, `aria-pressed` state,
  persistence, correct initial theme, 3 events rendered, form error summary, four invalid
  fields, error text, focus movement, error clearing, success message, form reset, labels,
  skip link, and current-page navigation. Result: **42 passed, 0 failed**.
- Computed contrast ratios in both themes from live computed styles: light theme 16.33:1
  (body), 8.07:1 (muted), 7.72:1 (primary button), 7.40:1 (link); dark theme 16.64:1,
  10.62:1, 11.54:1 and 12.80:1.
- Checked for horizontal overflow at 320 px: `scrollWidth` equals `clientWidth` on all
  three pages.
- Checked all internal links and fragment targets resolve, all IDs are unique, and every
  input has a label. `node --check` passes on both scripts.
- Visually reviewed light and dark desktop screenshots and 390 px mobile screenshots.

These checks are not an accessibility conformance claim, and no real screen reader,
browser zoom or assistive-technology testing was performed.

## Limitations

- The organization, people, events and contact details are fictional. The email uses the
  reserved `.example` domain and the phone number is a 555 placeholder.
- The contact form does not send or store anything; the success message says so. There is
  no backend.
- The event list and the custom form validation require JavaScript. Without it, events are
  replaced by a contact note and the browser's native validation applies.
- The theme preference is saved in that browser profile only. System theme changes are
  followed only until the person chooses a theme.
- Sample data is fixed in `assets/data.js`; there is no CMS or editing interface.
- Testing was limited to headless Chromium; Safari, Firefox and real devices were not
  exercised.

## Viewing

Open `index.html` directly in a browser. Alternatively, serve the folder with any local
static file server; no server-side code is used.
