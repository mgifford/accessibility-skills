# Evaluation Reports

This directory is the public reporting layer for the evaluation corpus. The
cases, prompts, reference fixtures, raw outputs, and model adapters stay under
[`evals/`](../evals/); these pages summarize and link to that evidence.

## Report site

The static, no-JavaScript dashboard is
[`reports/site/index.html`](./site/index.html). It covers:

- what the evidence supports, observes, and does not establish;
- every model tested, with first/last test dates and evidence status;
- recorded runs with conditions, samples, results, and links;
- the review pilot's original automatic scores and the corrected reassessment,
  labelled separately;
- the human adjudication queue and its current reviewed/pending status;
- the engineering expectation coverage page, generated from the contracts;
- the model capability profile page, generated from the live profile;
- the external Microsoft A11y LLM Eval as a benchmark not run here.

GitHub Pages deploys it through
[`.github/workflows/pages.yml`](../.github/workflows/pages.yml). It is published at <https://mgifford.github.io/accessibility-skills/> with
**GitHub Actions** as the Pages source.

Build locally:

```bash
npm run build:reports
node tests/test-page-evals.mjs --case reports-site
```

The dashboard is itself evaluated for landmarks, heading structure, skip link,
dark mode, forced colours, 320px reflow, and axe in light/dark.

## Cross-package evaluation

A comparison with [`zivtech/accessibility-skills`](https://github.com/zivtech/accessibility-skills)
and the canonical [Related Projects](https://github.com/mgifford/ACCESSIBILITY.md#related-projects)
needs separate build, review and retrofit tracks. The package inventory and
scorecard design are in [`packages.json`](./packages.json) and
[`cross-package-evaluation.md`](./cross-package-evaluation.md). One 18-call review
pilot has been run. Its original automatic scores are preserved, but they are
superseded for interpretation by the corrected reassessment; neither is a
package ranking.

## Results licence

The report text and evaluation results are intended for **CC BY-SA 4.0**, once
the collaborating authors agree. Code remains AGPL-3.0; external packages keep
their own licences. See [`NOTICE.md`](./NOTICE.md) for scope and attribution.

## Engineering evaluation layer

The repository is adding realistic development scenarios, versioned evaluation
contracts and expectation coverage under
[`evals/engineering/`](../evals/engineering/README.md). The first two scenarios
are a theme-aware website and a dynamic multi-part form. Five exploratory live
runs (theme baseline, theme guided, form baseline, form guided and form guided repeat) and one release-readiness
review exist; there are no repeats and no statistical comparison. The runner and evaluators are also
validated with labelled reference fixtures. See
[`docs/ENGINEERING_EVALUATION_FRAMEWORK.md`](../docs/ENGINEERING_EVALUATION_FRAMEWORK.md).

## Current evidence at a glance

| Report | What it is | Result |
|---|---|---|
| [`eval-report.md`](./eval-report.md) | Deterministic stored-response assertions; no model | 31 manifests, **604/604** checks |
| [`evals/page-level/results/cloudflare-2026-12-09/`](../evals/page-level/results/cloudflare-2026-12-09/README.md) | Cloudflare 8B, A/D, one sample | Generation A 10/14, D 11/14; repair A 2/3, D 3/3 |
| [`evals/page-level/results/cloudflare-open-models-2026-12-09/`](../evals/page-level/results/cloudflare-open-models-2026-12-09/README.md) | Four open models, one sample per case | Repair all 3/3; chart 12/19, 16/19, 17/19; Qwen no response |
| [`docs/AGENT_EVALUATION_RESULTS.md`](../docs/AGENT_EVALUATION_RESULTS.md) | Icon-button A–E, one sample | Ceiling; all conditions correct |
| [`docs/REPAIR_EVALUATION_RESULTS.md`](../docs/REPAIR_EVALUATION_RESULTS.md) | Drupal dialog A/D and A–E | Ceiling; all chose the existing API |
| [`docs/REACT_FORM_EVALUATION_RESULTS.md`](../docs/REACT_FORM_EVALUATION_RESULTS.md) | React 18 form A–E | Ceiling; all kept react-hook-form |
| [`evals/review/results/cloudflare-2026-12-09/`](../evals/review/results/cloudflare-2026-12-09/README.md) | Review pilot, Mistral Small 24B, 18 calls | Original v1 scores preserved; v2 reassessment: control identified both families 3/3, only 1/3 fully diagnosed both. Human adjudication queue: 0/70 reviewed; precision not computed |

## Models tested

See [`analysis-microsoft.md`](./analysis-microsoft.md) for what the external Microsoft report can and cannot support.

| Model | Provider | Harness | First / last tested | Status |
|---|---|---|---|---|
| `deepseek-account/deepseek-flash` (DeepSeek-V4.1-Flash) | DeepSeek | DSH 0.2.2-rc.5 subagents | 2026-12-08 / 2026-12-09 | Exploratory |
| `deepseek-flash` | DeepSeek | DSH headless, read-only | 2026-12-09 / 2026-12-09 | Smoke |
| `@cf/meta/llama-3.1-8b-instruct-fp8-fast` | Cloudflare Workers AI | `cloudflare-agent.mjs`, no gateway | 2026-12-09 / 2026-12-09 | Smoke |
| `@cf/meta/llama-3.3-70b-instruct-fp8-fast` | Cloudflare Workers AI | `cloudflare-agent.mjs`, no gateway | 2026-12-09 / 2026-12-09 | Smoke |
| `@cf/qwen/qwen2.5-coder-32b-instruct` | Cloudflare Workers AI | `cloudflare-agent.mjs`, no gateway | 2026-12-09 / 2026-12-09 | Partial; chart no response |
| `@cf/mistralai/mistral-small-3.1-24b-instruct` | Cloudflare Workers AI | `cloudflare-agent.mjs`, no gateway | 2026-12-09 / 2026-12-09 | Smoke |

The machine-readable registry is [`models.json`](./models.json). Update it when a
model is tested or a run is recorded. Do not add a model without a date, harness,
sample count, and evidence link.

## What the reports can and cannot say

**Supported by the evidence:**

- The rendered checks execute and catch missing structure, contrast, dark-mode,
  forced-colours, and reflow failures.
- The goose baseline reproduces its two named defects; a surgical patch fixes
  them and preserves unrelated structure.
- The repair case detected a misleading hidden label that a wording-only check
  would miss.

**Observed but not established:**

- Repairing two explicit defects is a ceiling for every tested condition-D
  model. The 8B control was 2/3; all others were 3/3.
- Generation is harder: confirmation tied at 11/14 across four models, while
  chart scores were 12/19, 16/19, and 17/19. Qwen returned no chart response.
- The common failures are target size, contrast, dark-mode completeness, and
  reflow — not missing landmarks or names.

**Not established:**

- A statistically meaningful skill effect, model ranking, WCAG conformance, or
  assistive-technology outcome.
- Cost per run: the Cloudflare adapter does not yet capture token/API usage.

## Updating the reports

1. Add or update the run under `evals/` with raw outputs and limits.
2. Update [`models.json`](./models.json): model metadata and a run record.
3. Run `npm run build:reports`.
4. Run `npm run test:reports` and `npm run test:rendered`.
5. Do not copy raw output into this README; link to its record.

Generated outputs `eval-report.json` and `eval-report.md` come from
`npm run report:evals`. `eval-requirements.*` are a historical snapshot and are
not current counts.
