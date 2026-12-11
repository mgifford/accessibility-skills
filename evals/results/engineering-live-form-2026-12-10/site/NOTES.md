# Household support application — build notes

## What this is

A small, self-contained multi-step application form for a fictional community service
("Northfield Community Support"). It is plain HTML, CSS and JavaScript with no framework,
build step, package manager or external dependency. Synthetic sample data only.

## Files

- `index.html` — all pages: the four form steps, the review step and the confirmation view.
- `styles.css` — layout, light/dark colours, focus styles, responsive and print-independent styling.
- `app.js` — step navigation, conditional questions, household member list, validation,
  review rendering, confirmation and browser storage.
- `NOTES.md` — this file.

Open `index.html` directly in a browser. JavaScript is required to move between steps;
a notice is shown when it is off.

## Flow

1. **Your details** — name, date of birth, email, preferred contact method, address.
2. **Your household** — disability/health question, plus an "add household member" list
   (up to 8 people; each can be removed).
3. **Support you need** — support types, income, benefits.
4. **Review and submit** — answers collected from the form, with a "Change" button per
   section, then a declaration.
5. **Confirmation** — reference number and next steps, plus "Start another application".

## Conditional questions

- Phone number appears only when email is *not* the preferred contact method.
- Address fields or "where can we send letters" appear depending on the fixed-address answer.
- "What adjustments would help" appears when a household member has a disability or condition.
- Each household member's "Is this child in your care?" question appears only when their
  date of birth is under 18.
- A member's "Describe the relationship" field appears only for "Other".
- Dietary needs appear when food support is selected; transport question appears when
  transport support is selected; benefit details appear when benefits are received.

Hidden fields are excluded from validation and from the review summary.

## Validation

- Checked when continuing to the next step and when submitting; errors appear inline below
  the field and in an error summary at the top of the form.
- Each summary item links to the field so the problem can be corrected quickly.
- Rules include required answers, email format, phone digit count, postal code shape,
  date-of-birth handling (real date, not in the future, applicant 18 or over), and at
  least one support type.

## State

- Answers are saved to `localStorage` under the key `northfield-support-application-v1`
  as the user types (debounced), and are restored on reload.
- "Delete saved answers" and "Start another application" clear the saved draft.
- Submitting clears the draft and generates a random reference number in the browser.
- Nothing is sent to a server; there are no fetch/XHR calls and no network assets.

## Decisions and limitations

- Validation and review are client-side only. A real service would need server-side
  validation, authentication and a submission endpoint.
- Each member's data is read from the rendered form; adding or removing a member
  re-renders the list from the current answers.
- Dates use the browser's native date input, so the displayed format depends on the
  browser locale.
- The reference number is generated for display only and is not stored or sent anywhere.
- The form is English-only and has no file upload, save-and-resume across devices, or
  print summary.
- The page was smoke-tested in a local browser: step navigation, conditional fields,
  add/remove members, validation summary and links, review/change, submission,
  persistence on reload, and storage clearing. That is not a full assistive-technology
  audit.
