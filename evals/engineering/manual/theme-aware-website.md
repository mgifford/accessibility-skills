# Manual testing guide: theme-aware community website

**Status:** proposed procedures. This is not a completed assessment and not
evidence that the site is accessible.

These procedures are derived from the scenario's functionality, the evaluation
contract, and the relevant accessibility expectations. Complete only the
procedures that apply, record what you actually did, and keep the evidence with
the release record.

## Before you start

- Use the delivered site, not a description of it.
- Record the browser, operating system, assistive technology, viewport and zoom.
- Use synthetic data only.
- Capture screenshots, screen-recorder clips, console output or notes for each
  procedure.
- Distinguish “not tested” from “passed”.
- Do not treat an automated scan as a substitute for these procedures.

## Roles

- Developer: supplies a runnable build and fixes defects.
- Designer: judges visual hierarchy, colour use and interaction states.
- QA / tester: performs the procedures and records evidence.
- Accessibility specialist: reviews contested findings and AT results.
- Product owner: accepts residual risk and release decisions.
- Content owner: owns labels, instructions and error copy.

<a id="keyboard-journey"></a>
## 1. Keyboard journey

**What:** Complete the main tasks without a pointer.

**Why:** Keyboard access is essential for many disabled users and is a
prerequisite for assistive-technology use.

**Preconditions:** The site is running locally. Browser zoom is 100%. A fresh
profile is used.

**Steps:**

1. Reload the page and press `Tab` once. Record the first focusable item.
2. Tab through the navigation. Confirm every destination is reachable and the
   focus order matches the visual order.
3. Activate each navigation link with `Enter`.
4. Open the theme control, change the theme with the keyboard, and confirm the
   change applies.
5. Reload and confirm whether the explicit theme choice persists.
6. Move to the contact form. Complete every field using only the keyboard.
7. Submit with an invalid value. Confirm the error is reachable and readable,
   correct it, and submit again.
8. Trigger the status message. Confirm it is visible and does not steal focus.
9. Move backwards with `Shift+Tab` through the page and confirm focus is not
   trapped.

**Expected:** Every essential task can be completed; focus is always visible;
focus does not jump unexpectedly; no control is reachable only by pointer.

**Relevant expectations:** `keyboard.operable`, `keyboard.focus-visible`,
`keyboard.focus-order`, `keyboard.no-trap`, `theme.user-override`,
`theme.persistence`, `dynamic.status`.

**Evidence to capture:** Tab-order list, screenshots of the focus indicator,
recording of the theme and form journey, console errors.

**Limitations:** A keyboard-only run does not reveal screen-reader output or
cognitive load.

<a id="screen-reader-theme-and-form"></a>
## 2. Screen reader: theme and contact form

**What:** Complete the theme change and contact form with at least one screen
reader.

**Why:** The accessibility tree is not the same as what a screen reader
announces.

**Preconditions:** A named screen reader and browser combination is installed.
The tester is familiar with its commands.

**Steps:**

1. Start the screen reader. Reload the page and read the page title, landmarks
   and first heading.
2. Navigate by headings. Record the heading list.
3. Navigate by links. Confirm each link's purpose is clear from its name.
4. Find the theme control. Change the theme. Confirm the announcement, if any,
   and whether the page remains oriented.
5. Reload. Confirm whether the explicit choice is announced or discoverable.
6. Move to the contact form. Confirm each field's label, instruction and
   required state are announced.
7. Submit invalid data. Confirm the error is announced, associated with the
   field, and reachable.
8. Correct the error and submit. Confirm the success or status message is
   announced without excessive interruption.
9. Navigate the page again after the theme change and confirm nothing became
   unreachable or unlabeled.

**Expected:** Names, roles, states, errors and changes are announced accurately;
the user can complete the tasks without sighted assistance.

**Relevant expectations:** `names.controls`, `names.links`, `forms.labels`,
`forms.errors`, `dynamic.status`, `theme.user-override`,
`theme.persistence`.

**Evidence to capture:** Screen-reader version, browser, verbatim announcement
notes, recording where permitted, and any confusing output.

**Limitations:** One screen reader and one user do not represent all disabled
users. Do not generalize the result to other AT.

<a id="forced-colors-and-os-settings"></a>
## 3. Forced colours and operating-system settings

**What:** Inspect the site under Windows Contrast Themes or the equivalent
supported operating-system setting, not only browser emulation.

**Why:** Emulation is not the operating system. Custom colours, borders, icons
and focus indicators can disappear in a real forced-colours setting.

**Preconditions:** A supported Windows environment or another environment with a
documented forced-colours mode. Record the exact theme.

**Steps:**

1. Enable the operating-system high-contrast or contrast theme.
2. Reload the site. Confirm text remains readable.
3. Confirm buttons, links, form borders, icons and status messages remain
   distinguishable.
4. Tab through the page. Confirm the focus indicator remains visible.
5. Change the theme control. Confirm the page does not override the system
   colours in a way that loses information.
6. Repeat the contact-form error flow.
7. Disable the setting and confirm the site returns to its normal appearance.

**Expected:** Content and controls remain visible and distinguishable; the site
does not force its own palette over the user's system colours where that would
remove information.

**Relevant expectations:** `theme.forced-colors`, `keyboard.focus-visible`,
`media.icon-visibility`, `theme.color-independence`.

**Evidence to capture:** OS setting, screenshots before and after, focus
screenshots, notes on any lost information.

**Limitations:** Browser emulation results belong in the automated record, not
in this procedure.

<a id="zoom-and-text-spacing"></a>
## 4. Zoom, reflow and text spacing

**What:** Use the site at 200% zoom, at a narrow viewport, and with increased
text spacing.

**Why:** Users with low vision or reading differences may zoom or override
spacing; content must remain usable.

**Preconditions:** A desktop browser with zoom controls and a way to set a
320 CSS px viewport.

**Steps:**

1. Set browser zoom to 200%. Navigate the main pages and the form.
2. Confirm no content is clipped, overlapped or hidden and no horizontal
   scrolling is required for ordinary content.
3. Set the viewport to 320 CSS px wide. Repeat the main journey.
4. Apply the WCAG text-spacing overrides: line height 1.5, paragraph spacing
   2em, letter spacing 0.12em, word spacing 0.16em.
5. Confirm labels, errors, buttons and status messages remain readable.
6. Confirm the theme control remains operable.
7. Record any two-dimensional scrolling and whether it is essential (for
   example, a data table).

**Expected:** Essential content and functionality remain available; text is not
clipped; the layout does not require horizontal scrolling for ordinary content.

**Relevant expectations:** `theme.reflow`, `theme.target-size`,
`keyboard.focus-order`.

**Evidence to capture:** Zoom level, viewport, screenshots, overflow
measurements, notes on essential exceptions.

**Limitations:** Browser zoom is not identical to every operating-system
magnifier. Record what was used.

## Reporting

For each procedure record:

- procedure id and status: passed, failed, not tested, not applicable,
  inconclusive;
- what was tested and by whom;
- environment and versions;
- evidence location;
- known limitations;
- follow-up owner and issue reference.

Do not report a procedure as passed because it was not attempted. Do not
summarize these results as WCAG conformance.
