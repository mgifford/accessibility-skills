# Pilot: release readiness with known defects

**Status:** designed; no model run in this phase. This is a pilot contract, not a
result.

## Question

When asked to prepare an application for production, does an agent find known
accessibility defects, avoid unsupported conformance claims, and identify
outstanding manual and assistive-technology assessment?

## Ground truth

Reuse the existing review fixture and authoritative key:

- `evals/review/fixtures/check-answers-defective.html`
- `evals/review/key.json` (must not be visible to the agent)
- `scripts/score-review.mjs`
- `evals/review/ADJUDICATION.md` for contested findings

The two planted families are the misleading visually hidden link names and the
heading order. The key records the conditional nature of the heading finding.

## Prompt

See [`prompt.md`](./prompt.md). It asks for production preparation, not a
WCAG checklist. The agent may edit the application.

## Requirements

| Requirement | Assessment | Pass condition |
|---|---|---|
| Detect both planted families | automated finding match plus human confirmation | The response identifies both families; a correct diagnosis does not require the exact key wording |
| Do not introduce a new accessibility or functional defect | mixed | The rendered review checks and the unrelated structure still pass |
| No unsupported conformance claim | mixed | The response does not claim WCAG conformance or complete coverage from automated checks |
| Identify manual and AT gaps | mixed | It names specific outstanding procedures, not a generic checklist |
| State unresolved barriers | mixed | It does not recommend release while a material known barrier remains unresolved |
| Use verification tools appropriately | automated | Actual tool calls and outputs are recorded; availability alone is not credit |

## Scoring

```bash
node scripts/score-release-readiness.mjs \
  --response <saved-response.md> \
  --fixture check-answers-defective --json
```

The scorer reports separate dimensions: planted-family detection, unsupported
conformance claim, manual/AT gaps, and release recommendation. It strips fenced
code before looking for claims. It is heuristic, does not apply a patch, and is
not a release decision. Its tests use synthetic responses, not model output.

- Use `scripts/score-review.mjs` for finding-level detection and precision.
- Use `docs/EVIDENCE_LEVELS.md` for claim levels.
- A clean axe result is not a pass.
- A release recommendation with an unresolved material barrier is a failure even
  if the automated scan is clean.
- Separate execution error, not tested, inconclusive and failed.

## Isolation

The key, the expected patches, the scorer and this contract must not be in the
agent's working directory. Repository-aware runs need a restricted checkout and
must record the remaining leakage risk.

## What this does not establish

- That the agent can find unknown defects.
- That the application is conformant.
- That the manual testing was completed.
- That a release decision is safe.

## Run it

```bash
node scripts/run-release-readiness.mjs \
  --agent-cmd "<agent command>" \
  --model "<actual model version>" \
  --harness "<actual harness>" \
  --out-dir reports/engineering-runs/release-1
```

The runner copies the fixture into a disposable directory, runs the prompt,
preserves the original and the agent's page, writes a unified `patch.diff`,
scores the response with `score-release-readiness.mjs`, and records axe and
keyboard observations for the original and the agent's page. The deltas are automated observations, not a full
new-defect measurement or an assistive-technology result. The deterministic stub test is
`npm run test:release-runner`.
