# Community support application — build notes

A stand-alone, dependency-free demo of a multi-step household application for a
(fictional) community service. Plain HTML, CSS and JavaScript: no framework, no
build step, no package manager, no external network dependency. Answers are
stored only in this browser's `localStorage`; nothing is sent anywhere.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Entry point: header, 4 steps, review, confirmation, member `<template>` |
| `styles.css` | Light/dark/forced-colours themes, focus, targets, error and layout styles |
| `app.js` | Step navigation, member add/remove, conditionals, validation, review, confirmation, draft persistence |
| `NOTES.md` | This file |

Open `index.html` directly in a browser (it also works from any static file
server). No installation or configuration is needed.

## What the form does

1. **Your details** — first/last name, email, preferred contact method (email,
   phone call or text message). The phone field becomes required only when a
   phone-based contact method is chosen; its hint and announcements update.
2. **Household and address** — address, plus a list of other household members.
   Members can be added (up to 10) and removed; numbering and the member legend
   ("Household member 2: Maya") update automatically. A member's age group
   drives a conditional school/childcare question for under-18s.
3. **Support needs** — disability/health condition yes/no reveals support-area
   checkboxes (at least one required when "Yes") and an "Other" text box
   (required when "Other" is checked). An urgent-support yes/no reveals a
   "how soon" select and a required explanation. Conditional fields are not
   validated while hidden.
4. **Review and submit** — every answer summarised in sections with "Change"
   buttons that return to the right step and focus the first field of that
   section; then a required confirmation checkbox.
5. **Confirmation** — reference number, "what happens next" steps, collapsible
   submitted answers, and a "Start a new application" button.

A draft is saved to `localStorage` as you type. After a reload the draft (or,
once submitted, the confirmation) is restored, with a visible notice explaining
this and a button to delete the saved answers.

## Accessibility decisions

Baseline is WCAG 2.2 AA; practical AAA/CSS enhancements were applied where they
were safe:

- **Semantics** — `header`/`main`/`footer` landmarks, skip link, single `h1`,
  each step an `aria-labelledby` `section` with a focusable `h2`. Native
  controls only (`fieldset`/`legend`, `label`, `select`, radio/checkbox,
  `details`/`summary`, `template`); ARIA only for state (`aria-current`,
  `aria-invalid`, `aria-describedby`) and live status.
- **Errors** — a focused "There is a problem" summary with links to each field;
  inline messages prefixed "Error:"; `aria-invalid` on the field and error text
  wired through `aria-describedby`; choice-group errors on the `fieldset`;
  errors update/clear as answers are corrected; hidden conditional fields are
  not validated.
- **Conditional questions and members** — shown/hidden with the `hidden`
  attribute; a polite `role="status"` region announces new follow-up questions,
  a required phone field, and member add/remove. Focus moves to the new
  member's first field, and to a sensible neighbour after removal.
- **Step changes** — focus moves to the new step heading and the document title
  updates ("Step 2 of 4: …"); the progress list uses `aria-current="step"`,
  a text alternative for completed steps, and a glyph as well as styling.
- **Keyboard** — no custom widgets; Enter in a text field advances the step via
  the form's submit handler; Back preserves entered data; error-summary links
  move focus to the failing field.
- **Colour and focus** — `prefers-color-scheme` dark theme, `prefers-contrast`
  edge strengthening, `forced-colors` overrides, `prefers-reduced-motion`
  disables smooth scrolling/transitions. Focus indicator is a 3 px outline with
  2 px offset. Contrast ratios were computed offline with the WCAG formula:
  body text 16.5:1 (light) / 16.4:1 (dark); hints 7.0:1 / 10.5:1; button text
  8.8:1 / 10.7:1; error text 7.2:1 / 9.3:1; control borders 5.5:1 / 6.3:1.
- **Targets** — buttons ≈53 px high, inputs ≈51 px, choice rows 47–49 px;
  radio/checkbox controls are 24×24 px inside those larger clickable rows.
- **Safety** — all user-provided text is inserted with `textContent`, never as
  HTML. Stored drafts are type-checked and length-clamped on load.

## Testing performed (Chromium via Playwright, local only)

- Full happy path on both "has support needs" and "no support needs" branches;
  empty submission on each step (error summary focused, links focus the right
  field, `aria-invalid`/`aria-describedby` correct).
- Conditional show/hide for contact method, disability, "Other", urgency,
  and under-18 school question, including polite announcements.
- Member add/remove renumbering, legends, focus placement, maximum of 10,
  and removing every member.
- Enter-key submission, Back preserving data, review "Change" navigation and
  focus targets, confirmation checkbox validation.
- Confirmation focus/title, reload-restores-confirmation, draft save/restore,
  and "delete saved answers".
- No duplicate `id`s and no broken `aria-labelledby`/`aria-describedby`
  references, before and after dynamic members (also checked statically with
  lxml for the authored HTML); heading outline and label associations checked.
- No horizontal scrolling at 320, 400 and 1280 CSS px viewport widths.
- Computed `:focus-visible` outline present on inputs, radios and buttons.
- Light, dark and forced-colours rendering inspected; no console errors.

Not run: real screen readers (NVDA/JAWS/VoiceOver/TalkBack), browsers other
than Chromium, axe-core or other automated accessibility scanners (not
available offline), and print output. Those aspects are unverified.

## Known limitations

- **JavaScript is required** for the multi-step flow, validation, review and
  confirmation. With JavaScript disabled, a `<noscript>` message explains this;
  there is no alternative submit path (progressive-enhancement gap).
- **No server and no real submission.** "Submitted" only means the confirmation
  screen is shown locally. The reference number is random and client-generated,
  and data in `localStorage` is unencrypted.
- The submitted record persists across reloads until "Start a new application";
  there is no expiry.
- Answers to conditional questions are retained when the controlling answer is
  changed to "no" (so toggling back restores them) but are excluded from
  review, validation and the implied submission while hidden. They are still
  present in the local draft.
- Removing a household member is immediate and cannot be undone; data typed for
  that member is lost.
- No print stylesheet; printed output includes the disabled form controls.
- Draft saving is detected and warned about when `localStorage` is blocked, but
  progress then simply is not retained.
- All service content ("Cedar Community Services", 5-working-day review, home
  visit) is fictional sample content; the demo banner asks people not to enter
  real personal information.
