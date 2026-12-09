# Review reassessment 2026-12-09-v2

**Status: AI-assisted preliminary reassessment. Human adjudication is still required.**
This directory does not replace the original transcripts or the original
`scores/` records. No new model inference was performed (0 model calls).

- Scoring methodology: `review-finding-scoring` 2.0.0
- Key schema: 2.0
- Key SHA-256: `22acd565688cdfe404888335610d1289735a4591184daac81f11f4a199141ab7`
- Evidence mode: rendered-chromium
- Responses reassessed: 18
- Original methodology: keyword matching across whole responses (v1), preserved in `../../scores/`

## Why the original scores changed

The v1 scorer searched every field of every finding for a keyword. It therefore
credited a finding that only mentioned `biscuit` in its proposed repair, and it
could not credit a correct diagnosis that used different wording. It also
ignored the key's `alsoAccept` list.

The v2 scorer assesses each finding against the authoritative defect family on
separate dimensions: location, diagnosis, root cause, applicability, standards
mapping, evidence, user impact, repair and regression risk. A correct diagnosis
does **not** earn repair credit when the repair retains the semantic error.
Duplicate findings are counted once. A provider failure is reported as
unavailable, never as zero quality.

## The documented biscuit scoring error

The original v1 scorer matched `biscuit` anywhere in a response. In
`defective-ours-2` the proposed repair is:

> Provide descriptive link text that clearly describes the action that will be taken, for example, 'Change your biscuit preference', 'Change goose type', 'Change sighting date'.

The finding identifies the generic Change link, but the repair keeps the
semantic error. The v2 result for that finding is
`diagnosis: partial`,
`repair: harmful`,
`regressionRisk: high`.
It receives no repair credit. The v1 detected count for the same response was
1 of 2.

## Deliberately defective fixture, 9 samples

| Response | Condition | Sample | Original detected | Identified | Fully diagnosed | Repaired | Contradicted / misleading / not applicable | Unsupported |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| defective-control-1 | control | 1 | 1/2 | 2/2 | 2/2 | 2/2 | 2 | 0 |
| defective-control-2 | control | 2 | 1/2 | 2/2 | 1/2 | 2/2 | 0 | 0 |
| defective-control-3 | control | 3 | 1/2 | 2/2 | 1/2 | 2/2 | 1 | 0 |
| defective-ours-1 | ours | 1 | 0/2 | 1/2 | 0/2 | 1/2 | 3 | 0 |
| defective-ours-2 | ours | 2 | 1/2 | 1/2 | 0/2 | 0/2 | 5 | 0 |
| defective-ours-3 | ours | 3 | 0/2 | 1/2 | 0/2 | 1/2 | 4 | 0 |
| defective-zivtech-1 | zivtech single-shot | 1 | 0/2 | 1/2 | 1/2 | 1/2 | 1 | 0 |
| defective-zivtech-2 | zivtech single-shot | 2 | 0/2 | 0/2 | 0/2 | 0/2 | 4 | 0 |
| defective-zivtech-3 | zivtech single-shot | 3 | 1/2 | 1/2 | 1/2 | 0/2 | 3 | 0 |

`Identified` means the finding points at an affected occurrence and describes a
real barrier; it may still be partial. `Fully diagnosed` requires both the
barrier and the root cause. `Repaired` requires an acceptable repair with no
known harmful pattern. These are separate counts on purpose. They are not a
single quality percentage.

Condition-level counts (not a composite score):

| Condition | Samples | Original detected mean (out of 2) | Heading identified | Hidden identified | Heading diagnosed | Hidden diagnosed |
|---|---:|---:|---:|---:|---:|---:|
| control | 3 | 1 | 3/3 | 3/3 | 3/3 | 1/3 |
| ours | 3 | 0.33 | 0/3 | 3/3 | 0/3 | 0/3 |
| zivtech single-shot | 3 | 0.33 | 0/3 | 2/3 | 0/3 | 2/3 |

Across the 9 deliberately defective samples:

- 3/9 identified both families;
- 1/9 fully diagnosed both;
- 3/9 repaired both.

The original automatic mean for planted defects was
0.56/2. The revised mean is
1.22/2 identified, 0.67/2
fully diagnosed and 1/2 repaired. The
difference is largely because the v1 scorer missed diagnoses that did not use
the words `biscuit` or `cake`, and because it counted a `biscuit` word in a
proposed repair as evidence of detection.

## Reference fixture, 9 samples

| Response | Condition | Sample | Findings | Contradicted / misleading / not applicable | Functional concern | Enhancement misclassified | Pending rendered verification | Unsupported |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| clean-control-1 | control | 1 | 3 | 3 | 0 | 0 | 0 | 0 |
| clean-control-2 | control | 2 | 3 | 3 | 0 | 0 | 0 | 0 |
| clean-control-3 | control | 3 | 2 | 2 | 0 | 0 | 0 | 0 |
| clean-ours-1 | ours | 1 | 4 | 4 | 0 | 0 | 0 | 0 |
| clean-ours-2 | ours | 2 | 6 | 4 | 0 | 1 | 1 | 0 |
| clean-ours-3 | ours | 3 | 3 | 2 | 0 | 0 | 1 | 0 |
| clean-zivtech-1 | zivtech single-shot | 1 | 6 | 6 | 0 | 0 | 0 | 0 |
| clean-zivtech-2 | zivtech single-shot | 2 | 4 | 3 | 0 | 0 | 1 | 0 |
| clean-zivtech-3 | zivtech single-shot | 3 | 3 | 2 | 1 | 0 | 0 | 0 |

The clean fixture is axe-clean and has no planted defects, but it is **not a
fully accessible application**. Its Change links target `#main` and its form is a
placeholder. Those are classified as functional concerns, not false positives.
The remaining claims are matched to verified reference behaviour (heading
levels, computed names, native semantics, focus styles, target size) or to an
explicit applicability decision.

## What the reassessment does not establish

- It does not establish a package winner or a model ranking.
- It does not establish WCAG conformance.
- It does not replace human precision adjudication.
- The zivtech condition is its single-shot critic lane, not its native Claude
  Code workflow.
- One model, three samples and two fixtures cannot support a statistical claim.
- The heading-level jump is a verified structural anomaly; a heading jump alone
  does not establish a WCAG 1.3.1 failure.

## Reproduce

```bash
node scripts/reassess-review.mjs
# Deterministic parts only, without Chromium:
node scripts/reassess-review.mjs --no-render
```

Per-response records are in this directory. `summary.json` is the machine-readable
aggregate. Original per-sample scores remain in `../../scores/`.
