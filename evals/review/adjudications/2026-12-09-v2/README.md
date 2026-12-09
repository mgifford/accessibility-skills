# Adjudication 2026-12-09-v2

Human review of the 70 findings in the corrected review reassessment.

| Artifact | Purpose |
|---|---|
| [`queue.md`](./queue.md) | Human-readable queue, grouped by response and priority. |
| [`queue.csv`](./queue.csv) | Spreadsheet view with the same IDs. |
| [`queue.json`](./queue.json) | Machine-readable queue generated from the reassessment. |
| [`decisions.json`](./decisions.json) | **Human input.** The only file a reviewer edits. Currently empty. |
| [`status.md`](./status.md) | Generated status. Currently `PENDING`, `humanReviewed: false`, precision not computed. |
| [`status.json`](./status.json) | Machine-readable status. |
| [`../../../ADJUDICATION.md`](../../ADJUDICATION.md) | Decision vocabulary, record format and review workflow. |

## Current state

- Queue: 70 findings.
- Reviewed: 0.
- Human-reviewed: no.
- Precision: not computed.

Six findings are `critical`, nine are `blocking`, 54 are `high`, and one is
`normal`. Start with the critical and blocking findings; they determine whether
the response identified the planted defects. The high-priority clean-fixture
claims determine precision and should be resolved before any precision figure is
published.

## How to start

```bash
# From the repository root
node scripts/adjudicate-review.mjs --init
node scripts/adjudicate-review.mjs --next
node scripts/adjudicate-review.mjs --evidence <reviewId>
node scripts/adjudicate-review.mjs --decide <reviewId> \
  --decision <decision> --rationale "<what you checked>" \
  --author <your-handle> --date YYYY-MM-DD
node scripts/adjudicate-review.mjs --validate
node scripts/adjudicate-review.mjs --report
node scripts/adjudicate-review.mjs --check
```

The queue is finding-level. A response that produced no finding for a defect
family has no queue item; the reassessment records the family as not identified.
Confirming a miss is a separate review step and is not counted in this queue.

`--evidence` writes a local pack with the current source, matching CSS,
accessibility tree, focus measurements and screenshots under `evidence/`.
Evidence directories are gitignored and are not decisions.

Do not edit `queue.json`, `queue.csv`, `queue.md`, `status.json` or `status.md`
by hand. Regenerate them with the script.

Do not record an AI as the author. Use `assistedBy` for model assistance and a
human handle for `author`. The validator rejects AI labels as authors and will
not set `humanReviewed: true` without human authorship.

This is a public record. Do not add private project data, sensitive scan evidence
or credentials.
