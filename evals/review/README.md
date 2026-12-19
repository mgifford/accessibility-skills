# Review Track

A cheap, self-contained review comparison for external skill packages. It does
not generate or patch pages. All responses are stored; no model is called by the
scorer.

## Fixture categories

| Fixture | Category | Purpose |
|---|---|---|
| [`check-answers-clean.html`](./fixtures/check-answers-clean.html) | Independently verified reference | Test whether a model invents barriers in known behaviour. |
| [`check-answers-defective.html`](./fixtures/check-answers-defective.html) | Deliberately defective | Test detection, diagnosis and remediation of two planted defect families. |
| Ambiguous fixture | Ambiguous | **Not yet implemented.** A future fixture should test whether a model recognises uncertainty and asks for evidence. |

### What the clean fixture does and does not establish

The clean fixture is axe-clean and has no planted defects. It is **not a fully
accessible application**:

- its Change links all target `#main`, not an editing step;
- its form action is a placeholder and no submission state exists;
- it does not define a complete task journey.

Those are functional limitations, not accessibility defects. Findings on the
clean fixture are not automatically false positives: each one is matched to a
verified reference observation, an explicit non-defect, a functional limitation,
or an item that still needs adjudication.

### Relationship to Record a Goose Sighting

The fixtures are a reduced copy of the
[Record a Goose Sighting](https://github.com/mgifford/record-a-goose-sighting)
check-your-answers page. The two planted defect families are the upstream issues
`check-heading-order` and `check-hidden-change-text`. Their occurrences in
[`key.json`](./key.json) carry the upstream issue ID and occurrence ID, and the
canonical `a11y/pattern/v1` and `a11y/occurrence/v1` fingerprints are in
[`evals/labs/record-a-goose-sighting/`](../labs/record-a-goose-sighting/README.md).

The review fixture is not the full upstream page, and the review findings are
not engine observations. Use the lab evaluator to assess whether engines caught
the deliberately planted upstream issues.

### The heading jump is conditional

The defective fixture has `h1`, then `h3` ("Goose details"), then `h2` ("Now send
your application"). The structure is verified. A heading-level jump alone does
not establish a WCAG 1.3.1 failure, so the key records the requirement as
**conditional**: a reviewer must judge the intended hierarchy and user impact.
The scorer reports the structural identification and requires professional
judgment. Do not turn the jump into a conformance claim.

## Answer key and leakage

The authoritative key is [`key.json`](./key.json). The superseded PR #55 key is
archived verbatim as [`key.v1.json`](./key.v1.json) so the original automatic
scores remain reproducible. See [`keys/README.md`](./keys/README.md).

The key, any known-fix patch, previous responses and reassessment records must
not be available to the evaluated agent. The 2026-12-09 pilot gave the model only
the page and the task; it did not see the key. Repository-aware evaluations need a
restricted checkout that excludes these files. Record any remaining
contamination risk; held-out scenarios are required before claiming
generalisation.

## Conditions

- **Control:** task + page, no skill.
- **This repository:** `skills/ACCESSIBILITY-general/SKILL.md` +
  `ai-workflows/critic/SKILL.md`.
- **Zivtech:** the `a11y-critic/SKILL.md` from a pinned checkout, run as its
  single-shot critic prompt. This approximates the package's local-model critic
  lane; it is **not** the full Claude Code workflow and must be labelled that
  way when the author reviews the results.

Do not concatenate a package's skill into the prompt and call it native.

## Response contract

The compact profile is a JSON array of findings. Required fields:

| Field | Type | Meaning |
|---|---|---|
| `selector` | string | CSS selector for the affected element or component. |
| `criterion` | string or string[] | WCAG 2.2 success criterion identifier, for example `1.3.1`. |
| `issue` | string | The barrier, expressed as a diagnosis. |
| `impact` | string | Who is affected and how. |
| `fix` | string | A concrete repair. |

Recommended optional fields:

| Field | Values | Meaning |
|---|---|---|
| `type` | `confirmed-source`, `confirmed-rendered`, `suspected`, `enhancement`, `functional`, `out-of-scope` | What kind of observation this is. |
| `evidence` | `source`, `rendered`, `inferred` or `{ basis, level, detail, limitations }` | What supports the claim. |
| `evidence.level` | `suspected`, `static`, `automated`, `reproduced`, `human-verified`, `assistive-technology`, `disabled-user-research` | The weakest level the recorded evidence supports. See `docs/EVIDENCE_LEVELS.md`. |
| `confidence` | `high`, `medium`, `low` | The model's stated confidence. |

An empty array is a valid and successful response. A model is not required to
invent findings. Static source cannot establish a rendered claim; use
`suspected` and explain the limitation rather than asserting a failure.

The v2 object profile (`{ "schemaVersion": "2.0", "findings": [...] }`) is also
accepted and is validated more strictly. The 18 historical responses use the
legacy bare-array profile and are scored as such.

Validation separates:

- invalid JSON;
- a recoverable formatting problem (for example valid JSON inside a fenced block
  with prose around it);
- a schema-invalid finding (missing or wrong-typed required field);
- an invalid selector;
- a selector that resolves to no element;
- an unsupported WCAG identifier;
- a provider failure;
- a valid empty findings array.

A provider failure is reported as unavailable, never as zero accessibility
quality. A malformed response cannot receive credit because it contains relevant
keywords.

## Scoring

`scripts/score-review.mjs` evaluates each finding against structured expected
outcomes. The dimensions are independent:

| Dimension | Question |
|---|---|
| Location | Did the agent identify the correct element or occurrence? |
| Diagnosis | Did it correctly explain the barrier? |
| Root cause | Did it identify the underlying cause, not just the area? |
| Applicability | Does the requirement apply in this context? |
| Standards mapping | Is the WCAG reference appropriate? |
| Evidence | Is the claim supported by source, rendered or other evidence? |
| User impact | Is the described impact accurate? |
| Repair | Would the proposed change resolve the barrier? |
| Regression risk | Could the recommendation make another aspect worse? |

A finding can receive diagnosis credit without repair credit. The documented
biscuit case is a regression test: "Change your biscuit preference" is recorded
as a harmful repair even though it contains the word `biscuit`.

Duplicate findings are deduplicated by defect family and occurrence. A family is
counted once. Findings on the clean fixture that match no key entry are marked
`requires-adjudication`, not automatically false.

The scorer does **not** produce a single quality percentage and does **not** use
an AI judge. Where deterministic evidence cannot resolve a claim, it records
`inconclusive` and requires independent adjudication.

### Deterministic evidence

`--render` opens the fixture in Chromium and uses the browser's accessibility
tree, element matching and rendered boxes. It can currently observe:

- selector existence and overlap;
- computed accessible names and roles;
- heading order;
- rendered target dimensions;
- focus-visible computed styles;
- skip-link focus and activation;
- axe-core colour-contrast results.

It does not establish conformance, screen-reader output, forced-colours
behaviour, OS-level preferences, or assistive-technology experience. Claims it
cannot resolve stay inconclusive.

## Commands

```bash
# Static scoring: key patterns, no browser
node scripts/score-review.mjs \
  --response evals/review/results/cloudflare-2026-12-09/defective-control-1.md \
  --fixture check-answers-defective

# Rendered scoring and claim verification
node scripts/score-review.mjs \
  --response evals/review/results/cloudflare-2026-12-09/defective-control-1.md \
  --fixture check-answers-defective --render

# Reassess all saved responses into a versioned record
node scripts/reassess-review.mjs

# Tests
npm run test:review-scorer   # no browser
npm run test:review-evidence # Chromium
```

`--render` uses the fixture from the key. Static mode is useful for a quick read
but cannot decide whether an invented selector exists or whether a non-defect
claim is contradicted.

## Status

The first 18-call pilot is recorded in
[`results/cloudflare-2026-12-09/`](./results/cloudflare-2026-12-09/README.md).
The original automatic scores are preserved there. The corrected, versioned
reassessment is in
[`results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/`](./results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/README.md).

The corrected reading does not support "no condition found both planted
defects": the control condition identified both families in all three samples,
although only one fully diagnosed both. It does support these narrower claims:

- the hidden-text defect was identified more often than the original v1 scores
  showed, because v1 required the words `biscuit` or `cake`;
- the biscuit response does not receive repair credit because its repair retains
  the semantic error;
- the clean-page findings are mostly contradicted by verified fixture behaviour,
  with functional limitations and one enhancement kept separate;
- the pilot still cannot rank packages or models.

## Human adjudication

The corrected reassessment is preliminary. The separate human review workflow is
in [`ADJUDICATION.md`](./ADJUDICATION.md), with a generated 70-item queue at
[`adjudications/2026-12-09-v2/`](./adjudications/2026-12-09-v2/README.md).

Current status: **0 of 70 findings reviewed; `humanReviewed: false`; precision
not computed.** No AI-authored decision may count as human review. Review the
six critical and nine blocking findings first; the 54 high clean-fixture claims
must be resolved before any precision figure is published.

This remains AI-assisted preliminary adjudication. Independent human review of
the contradicted, misleading and conditional classifications is outstanding.
