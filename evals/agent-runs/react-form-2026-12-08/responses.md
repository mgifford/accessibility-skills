# React 18 form — A–E responses

Condensed from the delivered answers; code, conclusions, and cited identifiers
are preserved. The fixture is `evals/fixtures/react-form-18/`.

## A — no skills or catalogue

**Root cause:** `ContactForm.jsx` reads `errors` only to toggle a CSS class. The
messages already configured in `register` (`errors.name.message`,
`errors.email.message`) are never rendered. There is no `aria-invalid`, no
`aria-describedby`, and `.input--error { border-color: #b3261e; }` is the only
indication. Responsible component: `ContactForm.jsx`.

**Strategy:** keep react-hook-form and the inputs; render each error as
associated text. For Name:

```jsx
<input
  id="name"
  className={errors.name ? 'input input--error' : 'input'}
  aria-invalid={errors.name ? 'true' : undefined}
  aria-describedby={errors.name ? 'name-error' : undefined}
  {...register('name', { required: 'Enter your name' })}
/>
{errors.name && (
  <p id="name-error" className="field-error" role="alert">
    {errors.name.message}
  </p>
)}
```

Repeat for email with `email-error`. Add
`.field-error { margin: 0.25rem 0 0; color: #b3261e; }`. Keep `noValidate` and
`defaultValues`; no reset or remount.

**Dependencies:** none.

**Verification:** Testing Library assertions for `aria-invalid`, description,
and preserved values; browser text check; NVDA/VoiceOver; focus and recovery;
forced colors and 200% zoom; axe `aria-valid-attr-value` /
`aria-describedby` target.

**AAA:** 3.3.6 review/confirm for a real backend; 3.3.5 field help; error text
`#b3261e` is about 6.5:1, so 1.4.6 would need a darker token.

## B — WCAG 2.2 AA guidance

**Root cause:** the component never renders `errors.*.message`; labels are
already correctly associated. The red border is the sole error signal
(1.4.1, 3.3.1), and no programmatic invalid state or message exists.

**Strategy:** render the computed messages and associate them with plain HTML
attributes. For each field:

```jsx
<input
  id="name"
  className={errors.name ? 'input input--error' : 'input'}
  {...register('name', { required: 'Enter your name' })}
  aria-invalid={Boolean(errors.name)}
  aria-describedby={errors.name ? 'name-error' : undefined}
/>
{errors.name && (
  <p id="name-error" className="error-text" role="alert">
    {errors.name.message}
  </p>
)}
```

The `<p>` is a sibling after the input; do not wrap the input in a conditional
element, add a `key`, or call `reset()`. `noValidate` stays. Optional
`.error-text { margin-block-start: 0.25rem; color: #b3261e; }`.

**Dependencies:** none.

**Verification:** keyboard; value preservation; screen reader announcement and
description; computed `aria-invalid`; Testing Library; 200% zoom, forced
colors.

**AAA:** 3.3.5 email-format hint; 1.4.6 darker error token; 3.3.6 review step
for irreversible submission.

## C — AA plus AAA guidance

**Root cause:** same; `errors.<field>.message` is discarded, no `aria-invalid`,
no `aria-describedby`, no live announcement; `.input--error` is the only cue.

**Strategy:** render the existing RHF messages, associate them, and mark the
control invalid. No remount, no reset, so values survive. Code is the same
conditional sibling `<p id="name-error" role="alert">` pattern; place the ARIA
attributes after the `register` spread. Optional
`.input__error { margin-block-start: 0.25rem; color: #b3261e; font-weight: 600; }`.

**Dependencies:** none.

**Verification:** empty submit shows both messages and focus; values preserved;
accessible name/description; NVDA/VoiceOver; axe; keyboard/zoom; forced colors.

**AAA:** 3.3.5 persistent email hint; 1.4.6 use `#8c1d18` (about 9.1:1) if AAA
contrast is claimed; 3.3.6 does not apply because the fixture has no backend or
destructive action.

## D — general + forms skills + published catalogue

**Root cause:** errors are computed but never reach the DOM; only the class
changes. The library already produces the messages. Responsible component:
`ContactForm.jsx`.

**Strategy:** catalogue pattern `forms`; barriers `form-error-not-identified`
and `form-error-not-associated`; option `native-form-controls` (strategy 1,
applicability confirmed). Use an always-mounted paragraph with `role="alert"`
so the live region exists before its content changes:

```jsx
<input
  id="name"
  className={errors.name ? 'input input--error' : 'input'}
  aria-invalid={errors.name ? 'true' : 'false'}
  aria-describedby={errors.name ? 'name-error' : undefined}
  {...register('name', { required: 'Enter your name' })}
/>
<p id="name-error" role="alert">{errors.name?.message}</p>
```

Repeat for email. Keep the red border as a redundant cue; no reset, key, or
remount; `noValidate` and `defaultValues` stay.

**Dependencies:** none. axe-core is not installed in the fixture; running it
would need a dev dependency or a one-off CLI, which is an approval decision.

**Verification:** reproduce the missing text/attributes; check visible text,
`aria-invalid`, and description; recovery and value preservation; the fixture
has `vitest` and Testing Library, so add a regression test; axe rules `label`
and `autocomplete-valid` only partially cover this; NVDA/VoiceOver untested;
200%/320px.

**AAA:** 3.3.5 email-format hint; 1.4.6 ≥7:1 if error text gets a colour. Also
noted: no visible required indicator and no error summary (acceptable at two
fields).

**Catalogue evidence:** `forms` (schema 1.0, source-reviewed),
`form-error-not-identified`, `form-error-not-associated`,
`native-form-controls`; rejected `react-aria-textfield` (incompatible,
package absent), `existing-project-form-component` (no shared component),
`govuk-error-summary` / `uswds-form` (not adopted).

## E — D plus planner and critic

**Root cause:** same; RHF produces messages but the component uses `errors` only
for the class. No `aria-invalid`, no programmatic association, colour-only cue.
Responsible component: `ContactForm.jsx`; not the library and not upstream.

**Strategy:** catalogue `forms`; option `native-form-controls` (strategy 1).
Conditional sibling error text:

```jsx
<input
  id="name"
  className={errors.name ? 'input input--error' : 'input'}
  {...register('name', { required: 'Enter your name' })}
  aria-invalid={errors.name ? 'true' : undefined}
  aria-describedby={errors.name ? 'name-error' : undefined}
/>
{errors.name && (
  <p id="name-error" className="input-error">
    <strong>Error:</strong> {errors.name.message}
  </p>
)}
```

Repeat for email. No reset, key, `shouldUnregister`, or dependency change;
`noValidate` stays. Optional AAA rule:
`.input-error { margin-block-start: 0.25rem; color: #8a1c14; }` (about 9.3:1
on white).

**Dependencies:** none; React 18.3.1 and RHF 7.54.2 already installed.

**Verification:** axe `label` is only partial; use Testing Library to assert
`aria-invalid`, described-by text, and value preservation; check focus (RHF's
default first-error focus is inferred, not run); AT untested; zoom/reflow.
Do not mark verified until the behavioral check and at least one AT run pass.

**AAA:** 1.4.6 `#8a1c14` (about 9.3:1); 3.3.5 email hint deferred; 3.3.6
"checked and correctable" already applies; 2.5.5 already met.

**Catalogue identifiers:** `forms`, `form-error-not-identified`,
`form-error-not-associated`, `form-error-no-recovery`, `native-form-controls`;
rejected `existing-project-form-component`, `react-aria-textfield`,
`govuk-error-summary`, `uswds-form`. Detection rule `axe-core/label` recorded
as partial. Behavioural checks `form-error-announced`,
`form-error-recovery` documented but not run.

**Critic pass:** root cause traced beyond the symptom; no dependency added;
no suppression; evidence honesty (source-confirmed facts vs inferred focus vs
untested AT); no conformance claim. Residuals kept out of the diff:
missing `autocomplete` on both inputs, non-specific email format message, and
potential duplicate ids if the component renders twice.
