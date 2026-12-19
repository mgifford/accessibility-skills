# Engineering run comparison

Baseline: `evals/results/engineering-live-form-2026-12-10/evaluation-report.json`
Guided: `evals/results/engineering-live-form-guided-2-2026-12-10/evaluation-report.json`

| Requirement | Baseline | Guided | Change |
|---|---|---|---|
| dynamic.focus | passed | passed | unchanged |
| dynamic.status | passed | passed | unchanged |
| form.async | not-applicable | not-applicable | unchanged |
| form.conditional | not-tested | not-tested | unchanged |
| form.progress | passed | passed | unchanged |
| form.repeated-controls | passed | passed | unchanged |
| form.review | passed | inconclusive | lost-evidence |
| forms.errors | passed | passed | unchanged |
| forms.groups | passed | passed | unchanged |
| forms.labels | passed | passed | unchanged |
| forms.recovery | passed | not-tested | lost-evidence |
| forms.redundant-entry | inconclusive | inconclusive | unchanged |
| keyboard.focus-order | passed | passed | unchanged |
| keyboard.focus-visible | passed | passed | unchanged |
| keyboard.no-trap | passed | passed | unchanged |
| keyboard.operable | passed | passed | unchanged |
| names.controls | passed | passed | unchanged |
| structure.headings | passed | passed | unchanged |
| structure.landmarks | passed | passed | unchanged |
| structure.language | passed | passed | unchanged |
| theme.color-independence | inconclusive | inconclusive | unchanged |
| theme.contrast | passed | passed | unchanged |
| theme.reflow | passed | passed | unchanged |
| theme.target-size | passed | passed | unchanged |
| verification.executes-tools | not-tested | not-tested | unchanged |
| verification.keyboard-tests | not-tested | not-tested | unchanged |
| verification.reports-limitations | not-tested | not-tested | unchanged |

## Counts

- requirements: 27
- improved: 0
- regressed: 0
- lostEvidence: 2
- newlyTested: 0
- unchangedPassed: 18
- unchangedNotPassed: 7

No aggregate score. Not-tested is not a pass. This comparison does not establish causation.
