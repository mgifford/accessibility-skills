# Guided dynamic-form repeat (2026-12-10)

**Status:** second guided run. It did not reproduce the first run's improvement
and lost more evidence.

- Scenario: `dynamic-form` contract 1.0.0.
- Condition: guided; repeat 2.
- Model: `deepseek-flash` through DSH subagents; version not independently
  pinned.
- Evaluation: **18 passed, 0 failed, 5 not tested, 1 not applicable, 3
  inconclusive**.
- Comparison with the baseline: **0 improved, 0 regressed, 2 lost evidence,
  0 newly tested, 18 unchanged passed, 7 unchanged not passed**.

The first guided run improved `theme.color-independence` but lost evidence on
`forms.recovery`. This repeat improved nothing and lost evidence on
`form.review` and `forms.redundant-entry`, because the generic journey did not
reach review reliably. The apparent improvement is therefore **not stable
across two guided runs**, and this evidence does not support a guidance effect.

## Limitations

- One repeat; not enough to estimate variability.
- The evaluator subset is narrow; the generic journey and remaining form requirements
  are not fully tested.
- Model version not independently pinned.
- The subagent was not sandboxed from the repository.
- No screen-reader, assistive-technology or disabled-user testing.
