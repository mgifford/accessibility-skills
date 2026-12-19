# Live guided dynamic form run (2026-12-10)

**Status:** one exploratory guided run. Not a controlled comparison and not a
conformance claim.

- Scenario: `dynamic-form` contract 1.0.0.
- Condition: guided. The prompt included `skills/ACCESSIBILITY-general/SKILL.md`;
  its hash is in `run.json`.
- Model: `deepseek-flash` through DSH subagents; version not independently
  pinned.
- Generated application: `site/` (four steps, conditional questions, member
  add/remove, validation, review, confirmation; local storage; no dependencies).
- Evaluation: **20 passed, 0 failed, 4 not tested, 1 not applicable, 2 inconclusive**.
- Comparison with the form baseline: **1 improved, 0 regressed, 1 lost evidence,
  0 newly tested, 19 unchanged passed, 6 unchanged not passed**.

## What improved

On the implemented subset, the guided run passed `theme.color-independence`, which the baseline recorded as
inconclusive, and lost evidence on `forms.recovery`. The other 19 passing
requirements were unchanged. This is a one-requirement difference plus one
evidence loss in one run, not a general guidance effect. The guided repeat
(`engineering-live-form-guided-2-2026-12-10`) recorded 18 passed and did not reproduce the improvement.

## Limitations

- One guided run plus one repeat.
- The evaluator subset is narrow; the full journey and many contract
  requirements remain not tested.
- Model version not independently pinned.
- The subagent was not sandboxed from the repository.
- No screen-reader, assistive-technology or disabled-user testing.
- The form is synthetic and has no server submission.
