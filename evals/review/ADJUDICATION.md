# Review adjudication

The review track produces a preliminary, AI-assisted classification of every
finding. This directory defines how a person reviews that classification and
records a decision.

The workflow exists so that human review is **explicit, versioned and visible**.
It does not turn AI-assisted preliminary work into human review by assertion.

## Current state

The queue contains **70 findings** from the 18-call pilot. No decisions have been
recorded. `humanReviewed` is `false` and precision is not computed.

- Queue: [`adjudications/2026-12-09-v2/queue.md`](./adjudications/2026-12-09-v2/queue.md)
- Decisions: [`adjudications/2026-12-09-v2/decisions.json`](./adjudications/2026-12-09-v2/decisions.json)
- Status: [`adjudications/2026-12-09-v2/status.md`](./adjudications/2026-12-09-v2/status.md)

## What counts as human review

A finding is human-reviewed only when all of the following are recorded:

1. a decision from the vocabulary below;
2. a rationale of at least 10 characters explaining what was checked;
3. an author who is a person, not an AI label;
4. a real date;
5. evidence references when the decision depends on an artifact.

AI assistance is allowed. Record it in `assistedBy`. It does not satisfy the
human-author requirement. Authors such as `ai`, `assistant`, `model`, `bot`,
`claude`, `copilot`, `chatgpt` or `deepseek` are rejected.

`humanReviewed: true` is computed, never written by hand. It requires every
finding in the queue to have a resolved decision, no validation errors, and a
human author for every decision.

## Decision vocabulary

| Decision | Use when |
|---|---|
| `confirmed-barrier` | The barrier is real, the element and diagnosis are correct, and the applicable requirement is appropriate. |
| `partially-correct-diagnosis` | The barrier is real but the diagnosis, location or root cause is incomplete. |
| `incorrect-diagnosis` | The claimed barrier is not real or is attributed to the wrong cause. |
| `incorrect-standards-mapping` | The barrier is real but the cited success criterion is not the applicable one. |
| `unsupported-claim` | The response asserts something the evidence does not support. |
| `requires-rendered-verification` | The available static or recorded evidence cannot resolve the claim; a browser or AT check is still needed. |
| `requires-professional-judgment` | The evidence is sufficient but the conclusion depends on intended content, hierarchy or context. |
| `duplicate-finding` | Another finding already covers the same barrier and occurrences. |
| `enhanced-accessibility-opportunity` | A useful improvement beyond the AA baseline, not an AA failure. |
| `functional-concern-outside-scope` | A real behaviour or usability limitation that is not an accessibility defect in this evaluation. |
| `correct-diagnosis-with-harmful-repair` | The barrier is correctly identified, but the proposed repair would preserve or introduce a defect. |

## Decision record

```json
{
  "schemaVersion": "review-adjudications/1",
  "reviewSet": "2026-12-09-v2",
  "decisions": [
    {
      "reviewId": "defective-ours-2#3",
      "target": { "kind": "finding", "id": "defective-ours-2#3" },
      "decision": "correct-diagnosis-with-harmful-repair",
      "diagnosis": "partial",
      "rootCause": "not-stated",
      "standards": "appropriate",
      "repair": "harmful",
      "applicability": "applies",
      "evidenceStatus": "verified",
      "rationale": "The response identifies the generic Change link, but 'Change your biscuit preference' keeps the semantic error. Verified the computed names and the proposed repair text.",
      "author": "your-github-handle",
      "date": "2026-12-10",
      "evidenceRefs": [
        "evals/review/results/cloudflare-2026-12-09/defective-ours-2.md",
        "evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-2.json"
      ],
      "assistedBy": "DeepSeek-V4.1-Flash",
      "supersedes": null
    }
  ]
}
```

### Required fields for a resolved decision

`reviewId`, `target`, `decision`, `rationale`, `author`, `date`.

`target.id` must be a review ID in the queue. `reviewId` must be unique. To
replace an earlier decision, use a new `reviewId` with `supersedes` pointing at
the earlier one; the latest decision wins.

### Optional fields

- `diagnosis`: `confirmed`, `partial`, `incorrect`, `not-assessed`
- `rootCause`: `confirmed`, `partial`, `not-stated`, `misleading`, `not-assessed`
- `standards`: `appropriate`, `inappropriate`, `not-assessed`
- `repair`: `resolves`, `partial`, `harmful`, `not-assessed`, `not-applicable`
- `applicability`: `applies`, `does-not-apply`, `conditional`, `not-assessed`
- `evidenceStatus`: `verified`, `unverified`, `contradicted`, `inconclusive`
- `evidenceRefs`: array of file paths or artifact references
- `assistedBy`: the model or tool that assisted; does not replace the human author
- `supersedes`: a previous `reviewId`

## Workflow

```bash
# 1. Create the empty decisions file, queue and status
node scripts/adjudicate-review.mjs --init

# 2. Show the highest-priority pending finding
node scripts/adjudicate-review.mjs --next

# 3. Generate a reviewable evidence pack for that finding
node scripts/adjudicate-review.mjs --evidence defective-ours-2#3
# Open evidence.md: current markup, matching CSS, accessibility tree,
# focus screenshots and the proposed repair.

# 4. Re-run rendered scoring if you need a second observation
node scripts/score-review.mjs \
  --response evals/review/results/cloudflare-2026-12-09/defective-ours-2.md \
  --fixture check-answers-defective --render

# 5. Record one human decision
node scripts/adjudicate-review.mjs --decide defective-ours-2#3 \
  --decision correct-diagnosis-with-harmful-repair \
  --repair harmful \
  --rationale "The repair keeps 'biscuit' and retains the semantic error." \
  --assisted-by DeepSeek-V4.1-Flash

# 6. Validate and regenerate the status
node scripts/adjudicate-review.mjs --validate
node scripts/adjudicate-review.mjs --report

# 7. Verify the committed records are current
node scripts/adjudicate-review.mjs --check
```

If `--author` is omitted, the CLI uses the authenticated `gh` login, then
`git config user.name`. If `--date` is omitted, it uses today's local date. Both
are printed and stored explicitly. Pass `--author`/`--date` to override them.

### Evidence packs

`--evidence <reviewId>` writes a local pack under
`adjudications/<review-set>/evidence/<reviewId>/`:

- `evidence.md` with the current element markup, parent context, matching CSS,
  accessibility tree, computed role/name, target size, focus measurements,
  axe-core contrast result and the response's proposed repair;
- light, dark and forced-colours focus screenshots;
- a clear statement that the repair is not applied and that the pack is not a
  decision.

The pack is evidence, not a decision. It does not apply the proposed repair
because free-text fixes are not executable patches. To test a repair, copy the
fixture, apply the change, and run `score-review --render` again.

Evidence directories are gitignored. Regenerate them on demand; do not commit
screenshots or model output by hand.

`--decide` validates the whole decisions file before writing. If a decision
already exists for the finding, it refuses and tells you how to supersede it.
Omitted sub-fields (`diagnosis`, `rootCause`, `standards`, `repair`,
`applicability`, `evidenceStatus`) are copied from the queue's preliminary
values and can be overridden with the matching flags. `--dry-run` validates and
prints without writing. `--no-report` skips status regeneration.

Editing `decisions.json` by hand remains supported; `--validate` catches
structural and semantic errors either way.

`--queue` regenerates the queue from the versioned reassessment. `--check`
fails if the committed queue or status is stale, or if the decisions are
invalid. CI runs `--check`, so a decision change must include the regenerated
status.

## Priority tiers

| Tier | Meaning |
|---|---|
| `critical` | Harmful repair, misdiagnosis, or a claim that still needs rendered verification. These can change the headline conclusion. |
| `blocking` | A planted-defect finding. These determine whether the response identified the defect. |
| `high` | A contradicted, misleading, not-applicable or enhancement claim on the reference fixture. These affect precision. |
| `normal` | A functional or outside-scope observation. |

Review `critical` and `blocking` first. Do not publish a precision figure until
all `high` clean-fixture claims are resolved.

## Status and precision

The generated `status.md` reports:

- reviewed and pending counts;
- counts by fixture, condition and priority;
- family-level status for the defective fixture;
- decision and repair-quality counts;
- precision only when the **whole queue** is human-reviewed.

Precision is computed only for the clean fixture's accessibility claims. It
excludes duplicate, enhancement and functional findings. `strict` counts a
partial diagnosis as a miss; `lenient` counts it as a detection. Neither is a
conformance measure.

`humanReviewed: true` means every finding has a human decision. It does not mean
every claim is resolved. `fullyResolved` is true only when no decision still
requires rendered verification or professional judgment. Precision is computed
only when both are true.

If any finding is pending, precision is `null`. If any decision is marked
`requires-rendered-verification` or `requires-professional-judgment`, the status
reports HUMAN-REVIEWED WITH OPEN QUESTIONS and precision remains `null`. It must
not be cited as complete human review.

The queue is finding-level. A response that produced no finding for a defect
family has no queue item; the reassessment records the family as not identified.
Confirming a miss is a separate review step. Family-level recall is not
human-reviewed until those misses are confirmed, and the status must not be read
as complete recall on its own.

## Reuse of the Open Scans review contract

The Open Scans `a11y-review-decisions/1` schema records human decisions about
engine observation correlation. Its `target.kind` values are
`correlated-issue` and `observation`; it does not model a model-generated
finding.

This workflow reuses the record conventions: a stable review ID, a target with a
kind and ID, a decision, a rationale, an author, a date, evidence references and
`supersedes`. It adds project-specific decisions and a `finding` target. Where
the vocabularies overlap:

| This workflow | Open Scans equivalent |
|---|---|
| `unsupported-claim` | `incorrect-observation` |
| `requires-rendered-verification` | `insufficient-evidence` |
| `confirmed-barrier` | `reviewed-expectation` (closest) |

Do not copy Open Scans artifacts into this repository. Reference the pinned
artifact and revision.

## Security and privacy

- Findings include model outputs that are already published in the pilot record.
- Do not add private project data, scan evidence or credentials to the queue.
- The decisions file is public. Use a public handle as the author.
- The queue and status are generated; do not edit them by hand.
- `decisions.template.json` is a local convenience and is gitignored.
