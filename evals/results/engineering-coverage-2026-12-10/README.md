# Coverage by run (2026-12-10)

Generated from the stored live-run evaluation reports and the scenario contracts:

```bash
node scripts/coverage-by-run.mjs \
  --run baseline=evals/results/engineering-live-theme-2026-12-10/evaluation-report.json \
  --run guided=evals/results/engineering-live-theme-guided-2026-12-10/evaluation-report.json \
  --run form=evals/results/engineering-live-form-2026-12-10/evaluation-report.json \
  --out evals/results/engineering-coverage-2026-12-10
```

| Run | Requirements | Passed | Failed | Not tested | Not applicable | Inconclusive |
|---|---:|---:|---:|---:|---:|---:|
| Theme baseline | 24 | 21 | 0 | 3 | 0 | 0 |
| Theme guided | 24 | 20 | 0 | 3 | 0 | 1 |
| Form guided | 27 | 20 | 0 | 4 | 1 | 2 |
| Form guided repeat | 27 | 18 | 0 | 5 | 1 | 3 |

Coverage means the requirement appears in the evaluation with a status. It is not
implementation evidence. Missing statuses are recorded as `not-tested`.

The form contract had 26 requirements before the `theme.contrast` requirement was
added during the consistency correction; the stored form run now maps all 27
contract requirements. See `coverage-by-run.json` for the exact gap ids.
