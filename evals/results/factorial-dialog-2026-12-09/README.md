# Factorial dialog pilot evidence (2026-12-09)

Public-safe subset of the clean round-2 working directories for the
[factorial pilot](../../../docs/FACTORIAL_PILOT_RESULTS.md). These are AI-assisted
outputs from an exploratory run, not verified accessibility results.

## Contents

| Path | What it is |
|---|---|
| `original.html` | Clean starting fixture with the focus defect and no hint comment |
| `condition-A/` | No guidance: repaired page, notes, test |
| `condition-B/` | Accessibility-skills only: repaired page, notes, test |
| `condition-C/` | Executed-evidence workflow only: repaired page, notes, baseline copy, reports, test |
| `condition-D/` | Both: repaired page, notes, pinned baseline copy, test |
| `evaluation-report.json` / `.md` | Hidden-test result, diff size, notes checklist and markup counts for clean run 1 |
| `repeats/` | Clean runs 2 and 3: combined summary, sanitized `index.html` and notes, per-run evaluation reports |
| `review-negative-control/` | Four conditions' empty review responses, scorer outputs and summary |
| `planted-review/` | Four conditions' findings, scorer outputs and summary for the defective fixture |
| `no-change/` | Four conditions' notes and evaluation for the already-correct page |
| `MANIFEST.md` | SHA-256 and byte count for every file |

The `condition-*/guidance/` directories are not copied here. Their content is the
repository's `skills/ACCESSIBILITY-general/SKILL.md`,
`skills/keyboard/SKILL.md` and `prompts/EXECUTED_EVIDENCE_WORKFLOW.md` at the
recorded revision.

## Reproduce the hidden test

From the repository root:

```bash
node tests/test-dialog-focus.mjs --fixture evals/results/factorial-dialog-2026-12-09/condition-A/index.html
node tests/test-dialog-focus.mjs --fixture evals/results/factorial-dialog-2026-12-09/condition-B/index.html
node tests/test-dialog-focus.mjs --fixture evals/results/factorial-dialog-2026-12-09/condition-C/index.html
node tests/test-dialog-focus.mjs --fixture evals/results/factorial-dialog-2026-12-09/condition-D/index.html
```

All four repaired pages pass the twelve checks. The starting `original.html`
fails the two focus-restoration checks. The hidden test is browser evidence, not
a conformance result.

## Provenance

- Model: `deepseek-flash` through DSH subagents; version not independently
  pinned.
- Browser: Chromium 159.0.8154.6 through Playwright 1.65.2.
- Isolated working directories; one run per condition.
- The first round was discarded because the fixture contained a comment naming
  the mutation. Only the clean second round is published here.

## What these files do not show

- That any guidance condition improves accessibility.
- That the repairs are correct in another browser, with a screen reader, or in a
  real product.
- That the notes are accurate. They are AI-generated claims and have not been
  independently verified.
- That the clean fixture is fully accessible.

Repository licensing and result licensing are described in the repository
[NOTICE](../../../reports/NOTICE.md) and [LICENSE](../../../LICENSE).
