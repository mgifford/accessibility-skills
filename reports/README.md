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
- the external Microsoft A11y LLM Eval as a benchmark not run here.

GitHub Pages deploys it through
[`.github/workflows/pages.yml`](../.github/workflows/pages.yml). Once Pages is
enabled for the repository with **GitHub Actions** as the source, it will be at
<https://mgifford.github.io/accessibility-skills/>.

Build locally:

```bash
npm run build:reports
node tests/test-page-evals.mjs --case reports-site
```

The dashboard is itself evaluated for landmarks, heading structure, skip link,
dark mode, forced colours, 320px reflow, and axe in light/dark.

## Current evidence at a glance

| Report | What it is | Result |
|---|---|---|
| [`eval-report.md`](./eval-report.md) | Deterministic stored-response assertions; no model | 31 manifests, **604/604** checks |
| [`evals/page-level/results/cloudflare-2026-12-09/`](../evals/page-level/results/cloudflare-2026-12-09/README.md) | One Cloudflare 8B model, one sample per condition | Generation A 6/15, D 8/15; repair A 2/3, D 3/3 |
| [`docs/AGENT_EVALUATION_RESULTS.md`](../docs/AGENT_EVALUATION_RESULTS.md) | Icon-button A–E, one sample | Ceiling; all conditions correct |
| [`docs/REPAIR_EVALUATION_RESULTS.md`](../docs/REPAIR_EVALUATION_RESULTS.md) | Drupal dialog A/D and A–E | Ceiling; all chose the existing API |
| [`docs/REACT_FORM_EVALUATION_RESULTS.md`](../docs/REACT_FORM_EVALUATION_RESULTS.md) | React 18 form A–E | Ceiling; all kept react-hook-form |

## Models tested

| Model | Provider | Harness | First / last tested | Status |
|---|---|---|---|---|
| `deepseek-account/deepseek-flash` (DeepSeek-V4.1-Flash) | DeepSeek | DSH 0.2.2-rc.5 subagents | 2026-12-08 / 2026-12-09 | Exploratory |
| `deepseek-flash` | DeepSeek | DSH headless, read-only | 2026-12-09 / 2026-12-09 | Smoke |
| `@cf/meta/llama-3.1-8b-instruct-fp8-fast` | Cloudflare Workers AI | `cloudflare-agent.mjs`, no gateway | 2026-12-09 / 2026-12-09 | Smoke |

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

- In one Cloudflare sample, the general skill repaired 3/3 vs 2/3 without it.
- In one Cloudflare sample, generation was incomplete in both conditions, with
  D slightly ahead of A.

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
