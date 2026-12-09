# Agent run: icon-only close button (2026-12-08)

Actual model outputs from the first exploratory comparison, preserved as
evidence. They are **not** hand-authored fixtures and must not be used as
stored-response fixtures for the normal `run:evals` suite.

- Model: `deepseek-account/deepseek-flash` (DeepSeek-V4.1-Flash)
- Harness: DSH 0.2.2-rc.5 subagents, one fresh context per condition
- Conditions A–E: see [the results report](../../../docs/AGENT_EVALUATION_RESULTS.md)

| File | Condition |
|---|---|
| `A.md` | No accessibility guidance |
| `B.md` | Conventional WCAG 2.2 AA guidance |
| `C.md` | AA plus explicit AAA stretch guidance |
| `D.md` | `ACCESSIBILITY-general`, `touch-pointer`, `keyboard` |
| `E.md` | D plus planner and critic |

`assertion-scores.json` records the deterministic `run:evals` scores for eval 4.
`render-results.json` records the independently measured rendered checks.

Statements inside the response files are the model's claims. Only the checks
reported in the results document were independently measured. One run per
condition is exploratory and is not statistically significant.
