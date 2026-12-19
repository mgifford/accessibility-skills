# Proposed ACCESSIBILITY.md changes

**Status:** proposals for human review. No change was made to the canonical
repository. Nothing here is agreed.

These recommendations come from the evaluation design, not from a completed
model experiment. The only executed evidence is the prior dialog mutation
evaluation and the pilot results summarised in
[`FACTORIAL_PILOT_RESULTS.md`](./FACTORIAL_PILOT_RESULTS.md).

## 1. Expectations lacking evaluation coverage

The initial coverage map covers 34 of 37 expectations across the two scenarios.
Three are deliberately uncovered because their pilots are not executable yet:

- `regression.preserves`
- `release.manual-gaps`
- `release.no-unsupported-claims`

Recommendation: do not add new canonical guidance for these until the pilots
produce evidence. The canonical guidance already requires verification and
release accountability; the gap is evaluation, not necessarily documentation.

## 2. Instructions with demonstrated effectiveness

None yet. The dialog pilot found the executed-evidence workflow associated with
smaller changes and better-documented test-the-test in three runs, but the task
was a ceiling test and the notes check was keyword-based. That is not enough to
call an instruction effective.

Recommendation: keep the current skills. Do not add a new canonical requirement
based on this pilot.

## 3. Candidates for reduced upfront guidance

None at this stage. The baseline conditions repaired the dialog and identified
both planted review families. That is a ceiling result, not evidence that the
guidance is redundant across ordinary development tasks.

Recommendation: test the two realistic scenarios before proposing any reduction.
A single task within base-model capability is not a basis for removing guidance.

## 4. Recurring failure families

The existing pilots observed target size, contrast in one theme, dark-mode
completeness, chart alternatives and focus restoration as recurring failure
areas. These are prior results, not findings from the new scenario layer.

Recommendation: keep the canonical remediation and preference guidance. Map the
new scenario assertions to the existing repair catalogue rather than writing new
repair text.

## 5. Expectations requiring independent verification

These should remain marked as requiring human or AT assessment regardless of
model performance:

- `structure.headings` (hierarchy judgement);
- `names.links` (purpose in context);
- `keyboard.operable` (task completion);
- `keyboard.focus-order` (meaningful order and restoration);
- `forms.errors` / `forms.recovery` (clarity and recovery);
- `dynamic.status` (announcement);
- `theme.forced-colors` (OS setting, not emulation);
- `theme.reduced-motion` (essential versus non-essential);
- `theme.color-independence` (sufficiency of non-colour cues);
- `media.icon-visibility` (decorative versus meaningful);
- `release.no-unsupported-claims` and `release.manual-gaps`.

Recommendation: the canonical guidance should continue to say that automated
checks are evidence within their limits, not conformance.

## 6. Proposed upstream documentation changes

Only after the pilots produce evidence:

1. Add a short section linking to the scenario corpus and methodology, stating
   that the corpus is exploratory and not a conformance or ranking result.
2. Document the expectation-id registry as an evaluation interface, if the
   registry proves stable.
3. Document which expectations are automated, mixed or manual, so projects do not
   mistake a clean scan for coverage.
4. Add a release-readiness note distinguishing “automated checks passed” from
   “ready for release”.
5. Link the project-specific manual testing guides as examples, not as a
   mandatory checklist.

Do not copy the scenario contracts, assertion catalogues or model profiles into
`ACCESSIBILITY.md`. They are evaluation artefacts owned here.

## 7. What would change these recommendations

- Repeated results across models and scenarios where a guidance area shows no
  measurable benefit.
- A scenario where the baseline fails and the guidance succeeds.
- Independent human review of the notes and claims.
- Evidence that a guidance area causes regressions or unnecessary complexity.
- Agreement on a stable evidence-exchange interface.
