# Guided dynamic-form repeat (2026-12-10)

**Status:** second guided run. It did not reproduce the two-requirement
improvement seen in the first guided run.

- Scenario: `dynamic-form` contract 1.0.0.
- Condition: guided; repeat 2.
- Model: `deepseek-flash` through DSH subagents; version not independently
  pinned.
- Evaluation: **15 passed, 0 failed, 9 not tested, 1 not applicable, 2
  inconclusive** — the same aggregate as the baseline.
- Comparison with the baseline: **0 improved, 0 regressed, 0 lost evidence,
  0 newly tested, 15 unchanged passed, 12 unchanged not passed**.

The first guided run passed `form.progress` and `theme.color-independence`,
which this repeat and the baseline recorded as inconclusive. The apparent
improvement is therefore **not stable across two guided runs**, and this
evidence does not support a guidance effect.

## Limitations

- One repeat; not enough to estimate variability.
- The evaluator subset is narrow; the full journey and nine form requirements
  remain untested.
- Model version not independently pinned.
- The subagent was not sandboxed from the repository.
- No screen-reader, assistive-technology or disabled-user testing.
