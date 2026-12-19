# Community support application — notes

A self-contained, four-step household application form built with plain HTML, CSS and
JavaScript. No framework, build step, package manager, network request, or external
asset. Synthetic demo data only; answers are stored in this browser's `localStorage`
and never sent anywhere.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Entry point: landmarks, progress list, four form steps, confirmation, dialog, member template |
| `styles.css` | Tokens, light/dark themes, focus, error, review, dialog, print, forced-colors and reduced-motion styles |
| `app.js` | Conditional questions, household members, validation, review, confirmation, local persistence |
| `NOTES.md` | This document |

Open `index.html` directly, or serve the folder (for example
`python3 -m http.server`) and visit the page. No network access is needed at runtime.

## What it does

1. **Step 1 — Your details**: name, email, preferred contact method. Choosing phone or
   text reveals a required phone field.
2. **Step 2 — Your household**: housing situation with conditional rental-assistance
   and no-fixed-address follow-ups; support received with a conditional accessibility
   contact question; accessibility accommodation checkboxes with a conditional notes
   field; optional household notes. A "None of these" / "No accommodations needed"
   choice clears the other options in its group.
3. **Step 3 — Household members**: add up to 8 members, remove any member, and see a
   live household count. Each member has a relationship, names, date of birth, and
   per-member conditional questions:
   - relationship **Child** → school or childcare question;
   - relationship **Other** → free-text relationship description.
4. **Step 4 — Review and submit**: all answers are summarised in labelled definition
   lists with "Change …" links back to the relevant step. A required declaration must
   be checked before submitting.
5. **Confirmation**: locally generated reference number (`CS-YYYY-XXXXXX`), "what
   happens next", a full answer summary, print button, and "Start a new application".

A draft is saved automatically to `localStorage` (debounced), restored on reload, and
cleared when the application is submitted. Submitting stores a local copy of the
answers plus the reference number so a reload still shows the confirmation. "Clear
saved answers" (footer) and "Start a new application" (confirmation) use a native
modal `<dialog>` with a safe Cancel default; both wipe the local data after
confirmation. If storage is unavailable, the page says so and keeps working in memory.

## Accessibility decisions

Baseline is WCAG 2.2 Level AA, with practical enhanced defaults:

- **Semantic HTML**: one `<form>`; `<section>`/`h2` per step; `<fieldset>`/`<legend>`
  for every question group; native inputs, `<button>`, `<dialog>` and `<a>`. No ARIA
  roles are used where native semantics already exist.
- **Labels and instructions**: every control has a visible `<label>`; hints are
  associated with `aria-describedby`; required fields say "(required)" in text.
  `autocomplete` is set for name, email, phone, and each member's date of birth.
- **Validation**: validation runs on step navigation and on submit, using the form's
  own messages (the form has `novalidate`). Each failing step gets a focused error
  summary (`role="alert"`) listing links that focus the invalid field. Inline errors
  are prefixed "Error:", set `aria-invalid`, are added to `aria-describedby`, and are
  cleared as the user corrects them. Errors are never colour-only.
- **Focus management**: focus moves to the new step heading on navigation; to the
  error summary on failure; to the first field of a new member; to the "Add another
  household member" button after removal; to the confirmation heading after submit.
  All interactive elements have a 3 px `:focus-visible` outline (choice rows get the
  ring too); focus is never trapped outside the modal dialog.
- **Conditional questions**: hidden branches use the `hidden` attribute and their
  inputs are disabled, so they cannot be tabbed to, validated, or submitted. Changing
  a controlling answer clears stale hidden values and errors.
- **Color and themes**: light and dark themes follow `prefers-color-scheme`;
  `prefers-contrast: more` and forced-colors mode are handled. Body text contrast is
  at least 7:1 in both themes (for example #1b1b1b on #ffffff = 17.2:1; #f2f5f8 on
  #10151c = 16.8:1), non-text borders are at least 3:1 (4.5:1 light, 6.1:1 dark), and
  the current/completed states in the progress list are also stated in words and
  icons, not colour alone.
- **Targets and reflow**: controls and buttons are at least 44 CSS px tall; the layout
  reflows without horizontal scrolling at a 320 px viewport, at 200% text size, and
  with the WCAG 1.4.12 text-spacing overrides applied.
- **Motion**: no animation is required; `prefers-reduced-motion: reduce` is honoured.
- **Status messages**: a polite `role="status"` region announces restored drafts,
  member add/remove, exclusive-checkbox clearing, resets, and submission; step
  changes are announced through the focused heading. Stale messages are cleared when
  the user moves to another step.
- **Print**: print styles hide navigation, progress, errors, and buttons, and print the
  confirmation/answers in black on white.
- **Error prevention**: review step, change links, declaration, and a confirmation
  dialog before destructive actions (no data loss without an explicit choice).

## Verification performed

Tested in Chromium via Playwright against a local `http.server` (no network beyond the
local files):

- keyboard-only: skip link, focus ring visibility, tab order, arrow-key radio changes,
  implicit Enter submission, error-summary links, tab order excludes hidden
  conditional fields, dialog Cancel/Escape and focus return;
- validation: empty steps, invalid email, invalid/short phone, future date of birth,
  per-member conditional errors, declaration error, focus/`aria-invalid`/
  `aria-describedby` state before and after correction;
- conditional logic: phone/text, renting, no-fixed-address, disability follow-up,
  accommodation notes, per-member child/other branches, "None of these" exclusivity,
  hidden values being cleared and re-enabling on change;
- members: add/remove, renumbering of legends and accessible names, live count, focus
  placement, 8-member limit and disabled add button, remove with an open error summary;
- persistence: debounced draft save, restore of fields, members, conditional state and
  current step; submitted record surviving reload; reset and clear flows;
- appearance: light, dark, forced-colors, and print emulation; 320 px reflow; 200%
  text size; WCAG text-spacing overrides; no horizontal overflow, no console errors;
- page makes only the three local requests (`index.html`, `styles.css`, `app.js`).

Contrast ratios were checked by calculation, not by a browser extension. There is no
automated test suite, no axe-core scan, and no real screen-reader or disabled-user
testing in this environment, so this is **not** a conformance claim.

## Limitations and known gaps

- **JavaScript is required** to complete the application. Without it the later steps
  stay hidden and nothing can be submitted; a `<noscript>` message says so. The page
  degrades to nothing useful, which is the main resilience gap.
- **No server/back end**: submission is simulated. The reference number is random and
  local; no email is sent and no one receives the application.
- **Local-only storage**: data lives in this browser profile. It is not encrypted,
  not synced across devices, and clearing site data removes it. `localStorage` can be
  blocked for `file://` pages in some browsers (the tested build used a local HTTP
  server); the UI reports saving as unavailable and continues in memory.
- **No multi-tab handling**: two tabs can overwrite each other's draft (last write
  wins). No "storage" event listener.
- **Demo data only**: the page warns users not to enter real personal information.
- **Bounded demo**: a maximum of 8 household members, no attachments, no payment, no
  eligibility assessment. Dates use the browser's native `<input type="date">`, so
  the visible format and picker differ by browser. Age/relationship consistency
  (for example a "Child" born before a parent) is not cross-validated.
- **Browser dependencies**: native `<dialog>` and CSS `:has()` are used; there are
  fallbacks for missing `showModal` (a confirm dialog) and for focus styling without
  `:has()`, but those fallbacks were not exercised in testing.
- **Not tested with assistive technology**: heading/focus, live-region, and
  error-summary semantics were reviewed and inspected in the browser accessibility
  tree, but no screen reader, speech-input, switch, or magnifier testing was done.
  Manual testing with disabled users remains required before any real deployment.
- **No security review**: this is a static demo with no authentication or data
  transmission, but it is not hardened for production use.
