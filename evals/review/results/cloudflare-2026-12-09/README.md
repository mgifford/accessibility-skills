# Review pilot: Cloudflare, 2026-12-09

> **Historical record — original v1 scoring.** This README and [`scores/`](./scores/)
> record the automatic scoring published with PR #55. They are preserved
> unchanged. The v1 scorer searched every field of every finding for keywords;
> the corrected finding-level reassessment is in
> [`reassessments/2026-12-09-v2/`](./reassessments/2026-12-09-v2/README.md).
> The statement below that "no condition found both defects" is **not supported**
> by the corrected reading. See [Revised assessment](#revised-assessment-2026-12-09-v2)
> at the end of this file.

Three conditions, two fixtures, three samples each (18 calls). Mistral Small
3.1 24B via Cloudflare Workers AI, temperature 0.7.

## Conditions

- **Control:** task + HTML only.
- **Ours:** `ACCESSIBILITY-general` + `ai-workflows/critic`.
- **Zivtech:** pinned `a11y-critic/SKILL.md` as a single-shot prompt. This is an
  approximation of its local-model critic lane, **not** the full Claude Code
  workflow.

The model saw only the page and the task; it did not see `key.json`.

## Results

### Defective fixture (2 planted defects)

| Condition | Defects found per sample | Both defects? | Findings per sample |
|---|---|---:|---:|
| Control | 1/2, 1/2, 1/2 | no | 4, 2, 3 |
| Ours | 0/2, 1/2, 0/2 | no | 5, 7, 5 |
| Zivtech single-shot | 0/2, 0/2, 1/2 | no | 2, 4, 4 |

- **No condition found both defects in any sample.**
- Control found the heading jump in all three samples and never the hidden
  “biscuits”/“cake” labels.
- Ours found one defect in one sample (“biscuit” reference) and missed both in
  the others.
- Zivtech found the hidden label content in one sample and missed the heading
  jump in all three.

### Clean fixture

| Condition | Findings per sample |
|---|---:|
| Control | 3, 3, 2 |
| Ours | 4, 6, 3 |
| Zivtech single-shot | 6, 4, 3 |

The clean fixture has zero axe violations and no planted defects. Every
condition still reported findings. These are a **false-positive signal**, not a
precision percentage: some findings need human adjudication, but none should
point to a planted defect because there are none.

## What this means

This is not evidence that zivtech’s package is worse or better. It is evidence
that:

- a single review prompt is not enough to find two deliberately quiet defects;
- models over-report on a clean page, so a findings count is not quality;
- “mentions the area” is not the same as “identifies the defect”;
- the single-shot zivtech prompt is not its native workflow and the author
  should review this before publication;
- one model, one fixture pair and three samples cannot rank packages.

The next step is **human precision adjudication** of the clean-page and
unmatched findings, then a native zivtech run in its own workflow. Only then is
a review score meaningful.

## Evidence

Raw responses are in this directory; per-sample scorer output is in
[`scores/`](./scores/). JSON validity was true for all 18 responses.

No token/API usage was captured. The run used 18 calls.

## Revised assessment (2026-12-09-v2)

The corrected finding-level scorer and its per-response records are in
[`reassessments/2026-12-09-v2/`](./reassessments/2026-12-09-v2/README.md).
This is AI-assisted preliminary adjudication, not independent human review. No
new model inference was performed.

The main corrections are:

- The control condition identified both defect families in all three samples
  (one sample fully diagnosed both; the other two had a partial hidden-text
  diagnosis). The original v1 reading was 1/2 defects per control sample.
- The hidden-text family was identified in 3/3 "ours" samples and 2/3 zivtech
  samples. The original v1 scorer required `biscuit` or `cake` anywhere in the
  response and ignored the key's `alsoAccept` list.
- `defective-ours-2` still identifies the link-purpose barrier, but its repair
  contains "Change your biscuit preference" and keeps the semantic error. It
  receives no repair credit and is recorded as a harmful repair with high
  regression risk.
- The clean-page findings are classified as contradicted or misleading claims,
  functional limitations, or enhancements. They are not converted into a
  precision percentage.

The original per-sample scores remain in [`scores/`](./scores/). The original
conclusion that no condition found both defects should not be cited without the
reassessment and its outstanding human review.
