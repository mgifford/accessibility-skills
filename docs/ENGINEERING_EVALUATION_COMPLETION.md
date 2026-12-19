# Engineering evaluation framework — completion report

> **Post-completion correction (issue #66):** after PR #65 merged, issue #66
> identified two false-pass paths. The follow-up change makes `forms.errors`
> compare state before and after submit, rejects pre-existing help text as error
> feedback, and makes negated notes such as "keyboard testing was not run"
> ineligible for keyboard-verification credit. Controls are in
> `tests/fixtures/issue-66/` and `tests/test-issue-66-false-passes.mjs`.

**Date:** 2026-12-11 · **Branch:** `feat/engineering-eval-framework` · **Status:** local
implementation complete; nothing published or pushed.

This report is an audit of what the engineering-evaluation layer now contains and
what it still cannot establish. It is not a conformance report for any project.

## Delivered

| Area | Evidence |
|---|---|
| Architecture, boundaries and versioning | [`ENGINEERING_EVALUATION_FRAMEWORK.md`](./ENGINEERING_EVALUATION_FRAMEWORK.md), `evals/engineering/methodology.json` |
| Theme-aware website scenario | `evals/engineering/scenarios/theme-aware-website/{prompt.md,contract.json}` |
| Dynamic multi-part form scenario | `evals/engineering/scenarios/dynamic-form/{prompt.md,contract.json}` |
| Assertion catalogue and expectation registry | `evals/engineering/assertions/`, `expectations.json` |
| Expectation coverage | 34/37 covered; `coverage.json`, `COVERAGE.md`, published `reports/site/coverage.html` |
| Scenario runner | `scripts/run-engineering-scenario.mjs`; extraction, guidance hashes, `--actions-file`, `--behaviour`, `--verification` |
| Theme evaluator | `scripts/evaluate-engineering-site.mjs`; 19/0/4/1 on the reference fixture |
| Form evaluator | `scripts/evaluate-engineering-form.mjs`; 23/0/3/1 on the reference fixture, reference and discovery-based journeys |
| Engineering-behaviour scoring | `scripts/score-engineering-behaviour.mjs`; tested, no live actions record yet |
| Verification-behaviour scoring | `scripts/score-verification-behaviour.mjs`; maps actions/response to `verification.*` |
| Regression pilot | `evals/engineering/pilots/regression-theme-2026-12-10/`; six controlled stages |
| Release-readiness pilot | scorer, runner, synthetic test and one live review run |
| Manual testing guides | `evals/engineering/manual/`; validated for structure and claim limits |
| Model capability profile | schema, builder, live profile from five runs; published `reports/site/profiles.html` |
| Coverage by run | `scripts/coverage-by-run.mjs`; `evals/results/engineering-coverage-2026-12-10/` |
| Evidence exchange references | reference-only example and validator; no producer adapters |
| Guidance lifecycle | eight ablation groups defined in `evals/engineering/experiments/guidance-ablation.json`; no ablation run |

## Live evidence

Five exploratory runs, one run per condition plus one guided-form repeat:

- theme baseline 21/0/3/0/0;
- theme guided 20/0/3/0/1;
- form baseline 20/0/4/1/2;
- form guided 20/0/4/1/2;
- form guided repeat 18/0/5/1/3.

The guided-form differences did not reproduce. No stable guidance effect is
supported. The small controls in the live form met the geometric 2.5.8 spacing
observation at one viewport.

## Acceptance checklist

| Criterion | Result |
|---|---|
| Historical results preserved | Yes — new directories; old results untouched |
| Existing harnesses reused | Yes — axe, Playwright, page evals, review scoring, regression scripts |
| Boundaries and methodology versioning | Yes |
| Realistic scenarios with contracts | Yes — 24 theme and 27 form requirements |
| Expectation coverage | Yes — 34/37, three intentional gaps |
| Implementation/verification separated | Yes — statuses, behaviour and verification scorers |
| Regression identification | Yes — controlled pilot detects and resolves regressions |
| Release readiness | One live exploratory run; heuristic scorer and observation deltas |
| Manual testing documented | Yes — two validated guides; **no human or AT execution** |
| Model profiles | Yes — one exploratory profile; not a ranking |
| Deterministic validation | Yes — `npm test` passes |
| No publishing, pushing or upstream changes | Yes — local branch only, clean worktree |

## Explicit limits

- One run per condition plus one repeat; no statistical comparison.
- Theme verification behaviours were not scored from live actions.
- No screen-reader, assistive-technology or disabled-user testing.
- No guidance ablation was executed; groups are definitions only.
- No producer adapters; evidence references are not fetched.
- The release runner measures axe and keyboard observations, not every new defect.
- Evaluators implement subsets; coverage is not evidence of implementation quality.
- The model version was not independently pinned; subagents were not sandboxed.

## Reproduce

```bash
npm test
npm run validate:evals
npm run validate:ablation
npm run validate:references
npm run validate:manual
npm run build:reports
node scripts/evaluate-engineering-site.mjs --site tests/fixtures/engineering-theme-reference.html
node scripts/evaluate-engineering-form.mjs --site tests/fixtures/engineering-form-reference.html
```
