# Live baseline run: dynamic form (2026-12-10)

**Status:** one exploratory live model run. Not a controlled comparison and not
a conformance claim.

- Scenario: `dynamic-form` contract 1.0.0.
- Condition: baseline (no accessibility guidance in the prompt).
- Model: `deepseek-flash` through the DSH runtime; version not independently
  pinned.
- Harness: DSH 0.2.2-rc.5 subagents.
- Generated application: `site/` (four steps: details, household, support,
  review, confirmation; local CSS/JS; no dependencies).
- Prompt: `prompt.txt`; the scenario prompt plus isolation instructions. Both
  hashes are recorded in `run.json`.
- Evaluation: **20 passed, 0 failed, 4 not tested, 1 not applicable, 2
  inconclusive** by the implemented form subset.
- Combined profile:
  `../../engineering/profiles/live-deepseek-flash-2026-12-10.json`.

## Target size

Several controls are roughly 22.4 × 22.4 CSS pixels. The geometric 2.5.8 spacing
observation finds no intersection of a 24px-diameter circle with another target,
so the evaluator records this as passing with the spacing exception. That is a
one-viewport geometric observation, not proof for every state or zoom level.

## Inconclusive or not tested

- Step progress text was not found by the evaluator's generic pattern.
- The first-step error check did not find visible error text, so colour
  independence is inconclusive.
- The reference-specific full journey (conditional question, add/remove,
  review, recovery, submission) did not apply because the generated form uses
  different identifiers and labels. It is not proof that the form lacks those
  behaviours.
- Async states are not tested.
- Verification behaviour and manual/AT gaps were not scored because no actions
  record was captured.

## Limitations

- One run; no repeats, no comparison, no statistical claim.
- The model version was not independently pinned.
- The subagent was not sandboxed from the repository; guidance leakage is
  possible.
- Only the implemented form evaluator subset ran.
- No screen-reader, assistive-technology or disabled-user testing.
- The form is synthetic and has no server submission.
