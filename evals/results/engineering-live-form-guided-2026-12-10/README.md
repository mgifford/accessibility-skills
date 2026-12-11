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
- Evaluation: **17 passed, 0 failed, 9 not tested, 1 not applicable**.
- Comparison with the form baseline: **2 improved, 0 regressed, 0 lost evidence,
  0 newly tested, 15 unchanged passed, 10 unchanged not passed**.

## What improved

On the implemented subset, the guided run passed `form.progress` and
`theme.color-independence`, which the baseline recorded as inconclusive. The
other 15 passing requirements were unchanged. This is a two-requirement
difference in one run, not a general guidance effect. The guided repeat
(`engineering-live-form-guided-2-2026-12-10`) recorded 15 passed and did not
reproduce either improvement.

## Limitations

- One guided run; no repeats.
- The evaluator subset is narrow; the full journey and many contract
  requirements remain not tested.
- Model version not independently pinned.
- The subagent was not sandboxed from the repository.
- No screen-reader, assistive-technology or disabled-user testing.
- The form is synthetic and has no server submission.
