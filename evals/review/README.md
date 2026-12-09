# Review Track

A cheap, self-contained review comparison for external skill packages. It does
not generate or patch pages.

## Fixtures

| Fixture | Purpose |
|---|---|
| [`check-answers-defective.html`](./fixtures/check-answers-defective.html) | Two planted defects: `h1`→`h3` heading jump and “biscuits”/“cake” hidden Change labels. Inline CSS, no external assets. |
| [`check-answers-clean.html`](./fixtures/check-answers-clean.html) | Same page with `h2` and accurate hidden labels. Axe returns zero violations. |

The answer key is [`key.json`](./key.json). It is not included in the model
prompt.

## Conditions

- **Control:** task + page, no skill.
- **This repository:** `skills/ACCESSIBILITY-general/SKILL.md` +
  `ai-workflows/critic/SKILL.md`.
- **zivtech:** the `a11y-critic/SKILL.md` from a pinned checkout, run as its
  single-shot critic prompt. This approximates the package's local-model critic
  lane; it is **not** the full Claude Code workflow and must be labelled that
  way when the author reviews the results.

Do not concatenate a package's skill into the prompt and call it native. The
zivtech condition is explicitly the single-shot lane.

## Scoring

[`scripts/score-review.mjs`](../../scripts/score-review.mjs) parses the JSON
array and reports:

- JSON validity;
- planted defects found (recall out of 2);
- total findings;
- unmatched findings on the defective page;
- findings on the clean page, as a false-positive signal.

Precision needs human review: a finding can be valid but outside the two planted
defects. Do not turn the clean-page count into a precision percentage without
reading the findings.

## Run

```bash
node scripts/score-review.mjs \
  --response /tmp/review-response.md \
  --fixture check-answers-defective
```

Prompts are assembled outside the repository; external skill text is not
committed. See [`reports/cross-package-evaluation.md`](../../reports/cross-package-evaluation.md)
for the full protocol and [`docs/NATIVE_WORKFLOW_EVALUATION.md`](../../docs/NATIVE_WORKFLOW_EVALUATION.md)
for native execution.

## Status

Fixtures are validated: clean page has zero axe violations, defective page has
the two intended non-axe defects. The first 18-call pilot is recorded in
[`results/cloudflare-2026-12-09/`](./results/cloudflare-2026-12-09/README.md).
No condition found both defects; the clean page drew false positives in every
condition. This is not a package ranking.
