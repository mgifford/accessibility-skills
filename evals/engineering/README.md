# Engineering evaluation layer

This directory holds the realistic scenario, contract and coverage layer for
evaluating AI-assisted accessibility engineering. It is not a model runner and
does not contain model results.

## Contents

| Path | Purpose |
|---|---|
| `methodology.json` | Domains, result statuses, planned interventions, provenance, lifecycle and versioning |
| `expectations.json` | Stable expectation ids, levels, standards references and assessment classes |
| `scenarios/*/prompt.md` | Accessibility-neutral development prompts |
| `scenarios/*/contract.json` | Versioned evaluation contracts, applicability and assertion references |
| `assertions/*.json` | Assertion definitions (observations, expected outcomes, evidence), not executed results |
| `behaviour/assertions.json` | Observable engineering behaviours and evidence levels |
| `profiles/` | Model capability profile schema and an explicitly illustrative example |
| `manual/` | Project-specific manual testing procedures |
| `pilots/` | Regression-preservation and release-readiness pilots, including an executed controlled theme regression pilot |
| `experiments/` | Defined, untested guidance-ablation groups and their lifecycle status |
| `coverage.json` / `COVERAGE.md` | Generated expectation coverage from the contracts; also published as `reports/site/coverage.html` |

## Commands

```bash
npm run validate:engineering   # contracts, expectations, assertions, profile
npm run coverage:engineering   # regenerate coverage.json and COVERAGE.md
npm run test:engineering       # deterministic tests for this layer
npm run run:scenario -- --scenario theme-aware-website --dry-run
npm run run:scenario -- --scenario theme-aware-website --agent-cmd "<command>"
npm run run:scenario -- --scenario theme-aware-website --guidance-file skills/ACCESSIBILITY-general/SKILL.md --dry-run
npm run evaluate:site -- --site <dir-or-index.html> --out <dir>
npm run evaluate:form -- --site <dir-or-index.html> --out <dir>
npm run score:release -- --response <saved-response.md> --json
npm run run:release -- --agent-cmd "<command>" --out-dir <dir>
npm run score:behaviour -- --run <scenario-run-dir> --json
npm run score:verification -- --run <scenario-run-dir> --json
npm run run:scenario -- --scenario theme-aware-website --agent-cmd "<command>" --actions-file actions.json --behaviour
npm run build:profile -- --input runs.json --out profile.json
npm run validate:ablation
npm run validate:references
npm run validate:manual
npm run coverage:runs -- --run baseline=<report.json> --out <dir>
```

## Rules

- The prompt must not reveal the evaluation contract.
- The baseline working directory must not contain the contract, assertions, key or
  expected patch.
- A contract or assertion definition is not evidence that a model passed.
- A coverage entry is not evidence of implementation.
- A clean automated scan is not conformance.
- Manual and assistive-technology assessment remain necessary where applicable.
- Historical A–E results keep their original methodology and identifiers.

## Current status

The two scenarios, contracts, expectation registry, coverage map, behaviour
assertions, profile schema, manual guides, scenario runner and two subset
evaluators exist. Reference fixtures evaluate at 19 passed/4 not tested (theme)
and 23 passed/3 not tested (form). Both scenarios also pass through the runner
end to end with a labelled deterministic stub; see
[`pilots/infrastructure-smoke-2026-12-09`](./pilots/infrastructure-smoke-2026-12-09/README.md). No model run has been executed against the
new scenarios. The three uncovered expectations are
release claims, manual gaps and regression preservation; their pilots are
designed but not executable yet.
