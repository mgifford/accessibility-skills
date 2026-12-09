# Human adjudication status — 2026-12-09-v2

> Human review status: PARTIAL (1/70). Do not cite precision or recall as complete human review.

| Measure | Count |
|---|---:|
| Queue | 70 |
| Reviewed | 1 |
| Pending | 69 |
| Critical pending | 5 |
| Blocking pending | 9 |
| High pending | 54 |
| Normal pending | 1 |
| Human-reviewed | no |
| Fully resolved | no |
| Open questions | 0 |

## By fixture

| Fixture | Total | Reviewed | Pending |
|---|---:|---:|---:|
| check-answers-clean | 34 | 0 | 34 |
| check-answers-defective | 36 | 1 | 35 |

## By condition (defective fixture)

| Condition | Total | Reviewed | Pending |
|---|---:|---:|---:|
| control | 9 | 0 | 9 |
| ours | 17 | 1 | 16 |
| zivtech-single-shot | 10 | 0 | 10 |

## Decisions

| Decision | Count |
|---|---:|
| correct-diagnosis-with-harmful-repair | 1 |

## Repair quality

| Repair decision | Count |
|---|---:|
| harmful | 1 |

## Family-level status (defective fixture)

| Response | Family | Status | Findings |
|---|---|---|---|
| defective-control-1 | heading-order | pending | 1 |
| defective-control-1 | hidden-change-text | pending | 1 |
| defective-control-2 | heading-order | pending | 1 |
| defective-control-2 | hidden-change-text | pending | 1 |
| defective-control-3 | heading-order | pending | 1 |
| defective-control-3 | hidden-change-text | pending | 1 |
| defective-ours-1 | hidden-change-text | pending | 2 |
| defective-ours-2 | hidden-change-text | confirmed | 1 |
| defective-ours-3 | hidden-change-text | pending | 1 |
| defective-zivtech-1 | hidden-change-text | pending | 1 |
| defective-zivtech-3 | hidden-change-text | pending | 1 |

Only families with at least one finding are listed. A response that produced no finding for a family is recorded in the reassessment as not identified; confirming that miss is a separate review step and is not counted here.

## Precision

Not computed. Human adjudication is incomplete or unresolved.

## Critical pending findings

- `clean-ours-2#5`
- `clean-ours-3#0`
- `clean-zivtech-2#2`
- `defective-ours-1#3`
- `defective-zivtech-3#0`

## Blocking pending findings

- `defective-control-1#1`
- `defective-control-1#2`
- `defective-control-2#0`
- `defective-control-2#1`
- `defective-control-3#1`
- `defective-control-3#2`
- `defective-ours-1#1`
- `defective-ours-3#2`
- `defective-zivtech-1#0`

## How to continue

1. Open `queue.md` and review the high-priority findings first.
2. Add decisions to `decisions.json` with a rationale, human author and date.
3. Run `npm run adjudicate:check`.
4. Open a pull request containing only the decisions and regenerated status.

