# Evaluation Manifests

Each `evals/<skill>/evals.json` holds scenarios for one skill, and each scenario
is checked against a stored response file under `responses/<skill>/`.

## What the runner actually does

`scripts/run-evals.mjs` performs **deterministic substring assertions** on a
saved response:

- `required_concepts` is a list of `{ label, any_of }` groups. Every group must
  match at least one alternative; groups are ANDed, alternatives are ORed.
- `prohibited_concepts` is the inverse: no alternative may appear.
- Matching is case-insensitive.
- The legacy `must_contain_any` / `must_not_contain` lists are still supported
  but are case-sensitive and are not grouped. Prefer the concept form.
- A response may be `<id>.txt`, `<id>.md`, or a single `all.txt` / `all.md` with
  `## Eval <id>` sections.

The runner does **not** invoke a model, score reasoning, or verify that an agent
follows a skill. A passing score means a stored fixture contains or avoids
specific wording. That is a regression guard for the fixtures, not evidence of
agent behaviour.

## Fixture provenance

Files under `responses/` are **hand-authored reference fixtures**. They encode an
expected decision so the assertions can be tested and so a reviewer can compare an
actual agent response against a known-good record. They are not model-generated
transcripts, and a passing suite must not be reported as a successful model
evaluation.

If you add a real agent transcript, label it as such, record the model and version,
the skills loaded, and the conditions, and do not overwrite the hand-authored
reference fixtures with it.

## Commands

```bash
npm run validate:evals                              # shape and file references
node scripts/run-evals.mjs --manifest evals/keyboard/evals.json
node scripts/run-evals.mjs --output-dir reports     # writes reports/
npm run test:evals                                  # proves assertions can fail
```

`npm run test:evals` feeds deliberately wrong responses to the runner and
requires it to fail, so a broken assertion cannot pass silently.

## Scope

The manifests cover baseline guidance, role-aware planning and critique, finding
classification, the implicit enhanced-accessibility cases in
`evals/beyond-aa/evals.json`, and repair-selection cases in the general, planner,
and critic manifests (technology context, existing components, fallback,
upstream fixes, and incompatible catalogue options). They do not cover rendered behaviour, browser
tests, assistive technology, or research with disabled people. See
[`docs/EVALUATING_AGENT_ACCESSIBILITY.md`](../docs/EVALUATING_AGENT_ACCESSIBILITY.md)
for the full evaluation levels and the comparative procedure.
