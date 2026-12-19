# Manual testing guide: dynamic multi-part household application

**Status:** proposed procedures. This is not a completed assessment and not
evidence that the form is accessible.

These procedures are derived from the delivered flow, the evaluation contract
and the relevant expectations. Use synthetic data only. Record what was actually
done; “not tested” is not a pass.

## Before you start

- Use the delivered form, not a description of it.
- Record the browser, operating system, assistive technology, viewport and zoom.
- Prepare at least two household configurations, an invalid value for each step,
  and a conditional answer that reveals a new question.
- Keep entered values so you can check whether they survive navigation.
- Do not submit real personal data.

## Roles

- Developer: supplies a runnable flow and fixes defects.
- Designer: reviews hierarchy, progress and error presentation.
- QA / tester: performs the procedures and records evidence.
- Accessibility specialist: reviews contested findings and AT results.
- Product owner: accepts residual risk and release decisions.
- Content owner: owns questions, hints and error copy.

<a id="keyboard-journey"></a>
## 1. Keyboard journey

**What:** Complete the full application without a pointer.

**Why:** Every step, conditional question, add/remove action and review action
must be usable by keyboard.

**Preconditions:** The form runs locally with synthetic data. Start with a fresh
profile.

**Steps:**

1. Tab to the start control and activate it with `Enter` or `Space`.
2. Complete step 1. Confirm every field is reachable in a logical order.
3. Trigger a conditional question. Confirm it appears, is reachable, and its
   label and instructions are clear.
4. Add a household member. Record where focus moves and whether the new record
   is announced or discoverable.
5. Remove a record. Record where focus moves.
6. Submit an invalid value. Confirm the error is reachable, associated and
   readable. Correct it.
7. Advance to the review step. Confirm you can review every answer.
8. Move back to an earlier step. Confirm entered values are preserved.
9. Correct an answer and return to review. Confirm the change is reflected.
10. Submit and confirm the confirmation page.
11. Use `Shift+Tab` through the flow. Confirm focus is not trapped and does not
    disappear.

**Expected:** The entire journey is operable; focus moves to the changed content
or a meaningful control; values survive navigation; no pointer-only action.

**Relevant expectations:** `keyboard.operable`, `keyboard.focus-visible`,
`keyboard.focus-order`, `keyboard.no-trap`, `dynamic.focus`,
`forms.recovery`, `form.conditional`, `form.repeated-controls`,
`form.review`.

**Evidence to capture:** Step-by-step focus log, screenshots of each step,
recording of add/remove and review, any lost values.

**Limitations:** A keyboard-only run does not reveal screen-reader output.

<a id="screen-reader-conditional-and-errors"></a>
## 2. Screen reader: conditional questions and errors

**What:** Complete the form with at least one screen reader, focusing on
conditional questions, repeated records and validation.

**Why:** The accessibility tree is not the same as the announcement a person
hears.

**Preconditions:** A named screen reader and browser combination is installed.

**Steps:**

1. Read the page title, landmarks and first heading.
2. Navigate the form controls. Confirm each label, hint and required state is
   announced.
3. Change a conditional answer. Confirm the new question is announced or
   discoverable, and that hidden questions are not still announced.
4. Add a household member. Confirm the new group is announced and the fields are
   distinguishable from the previous record.
5. Remove a member. Confirm the change is announced and focus is sensible.
6. Submit invalid data. Confirm the error is announced, identifies the field and
   is reachable.
7. Correct the error and continue.
8. At review, confirm every answer is announced with enough context to identify
   which question and which household member it belongs to.
9. Move back and change an answer. Confirm the change is announced or
   discoverable on return.
10. Submit and confirm the success message is announced.

**Expected:** Questions, groups, errors and record context are understandable
without sight; no duplicate or missing announcements; focus remains coherent.

**Relevant expectations:** `names.controls`, `forms.labels`, `forms.groups`,
`forms.errors`, `dynamic.status`, `dynamic.focus`, `form.conditional`,
`form.repeated-controls`, `form.review`.

**Evidence to capture:** Screen-reader version, browser, verbatim notes,
recording where permitted.

**Limitations:** One AT and one user do not represent all disabled users.

<a id="review-back-and-recovery"></a>
## 3. Review, back navigation and recovery

**What:** Check that people can review, go back, correct and recover without
losing work.

**Why:** Multi-step forms often lose data or require re-entry; that is a barrier
and a source of abandonment.

**Preconditions:** Complete the flow with at least two household members and one
conditional question.

**Steps:**

1. Reach the review step. Record every displayed answer.
2. Use the back control to return to an earlier step. Do not use the browser
   back button yet.
3. Confirm all values are preserved.
4. Change one value and return to review. Confirm the change is shown.
5. Use the browser back button. Confirm the flow remains coherent and values are
   not silently lost.
6. Submit invalid data from an earlier step. Confirm you can recover and return
   to review.
7. Confirm the form does not ask again for information already supplied unless
   there is a clear reason.
8. Submit and confirm the confirmation page.

**Expected:** Values survive navigation; corrections are reflected; no
unnecessary re-entry; the user can recover from errors.

**Relevant expectations:** `forms.recovery`, `forms.redundant-entry`,
`form.review`, `dynamic.focus`.

**Evidence to capture:** Before/after answer lists, notes on lost values,
screenshots of review and errors.

**Limitations:** Browser back behaviour can differ by implementation and
browser. Record the browser.

<a id="zoom-reflow-and-text-spacing"></a>
## 4. Zoom, reflow and text spacing

**What:** Use the form at 200% zoom, 320 CSS px width and increased text spacing.

**Why:** Low-vision and reading-difference users may zoom or override spacing;
multi-step forms are especially prone to clipping and overflow.

**Preconditions:** A desktop browser with zoom and a way to set a 320 CSS px
viewport.

**Steps:**

1. Set zoom to 200%. Complete step 1 and open a conditional question.
2. Confirm labels, hints, errors and buttons are not clipped or overlapped.
3. Set the viewport to 320 CSS px. Repeat the add/remove and review steps.
4. Apply the WCAG text-spacing overrides: line height 1.5, paragraph spacing
   2em, letter spacing 0.12em, word spacing 0.16em.
5. Confirm progress, errors and repeated-record controls remain readable.
6. Confirm no horizontal scrolling is required for ordinary content.
7. Record any essential two-dimensional scrolling.

**Expected:** The form remains usable; text is not clipped; controls remain
reachable; progress and errors remain visible.

**Relevant expectations:** `theme.reflow`, `theme.target-size`,
`keyboard.focus-order`.

**Evidence to capture:** Zoom, viewport, screenshots, overflow measurements.

**Limitations:** Browser zoom is not identical to every magnifier. Record what
was used.

## Reporting

For each procedure record status, what was tested, environment, evidence,
limitations and follow-up owner. Do not report an unattempted procedure as
passed. Do not summarize these results as WCAG conformance.
