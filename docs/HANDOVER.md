# Handover: evaluation work, 2026-12-09

**Status:** main is green (`test`, `sync-check`). One review-pilot PR is open for
the zivtech author. Pages is live.

## Where things stand

| Item | State |
|---|---|
| `main` | `15e44c0` |
| Open PR | [#55](https://github.com/mgifford/accessibility-skills/pull/55) — cross-package review pilot results; not merged |
| Report site | <https://mgifford.github.io/accessibility-skills/> |
| Code licence | AGPL-3.0 |
| Results licence | Intended CC BY-SA 4.0, pending author agreement; see `reports/NOTICE.md` |

Merged work: preference-aware alignment (#45), page-level evaluation (#46),
reports/Pages (#48/#49), open-model comparison (#50), cross-package design (#52),
review fixtures (#54). The review pilot is the only open change.

## What exists

### Skills and ownership

- Preference-aware procedures in `color-contrast`, `light-dark-mode`,
  `user-personalization`, `beyond-aa`, general, charts, SVG, progressive
  enhancement, behavioral testing, planner and critic.
- `docs/ARCHITECTURE.md` records preference ownership.
- No new preference skill, palette, simulator, observatory or repair resolver
  was added. Canonical data stays in `ACCESSIBILITY.md`.

### Evaluation layers

| Layer | Location |
|---|---|
| Stored-response assertions | `evals/*/evals.json`, `responses/*` |
| Page-level generation | `evals/page-level/` |
| Repair precision | `evals/goose-repair/` |
| Cross-package review | `evals/review/` |
| Model adapters | `scripts/dsh-agent.sh`, `scripts/cloudflare-agent.mjs` |
| Comparison harness | `scripts/compare-evals.mjs` |
| Rendered checks | `tests/test-page-evals.mjs`, `tests/test-goose-repair.mjs` |
| Reporting registry | `reports/models.json` |
| Static dashboard | `reports/site/`, `.github/workflows/pages.yml` |
| Cross-package design | `reports/cross-package-evaluation.md` |
| Native workflow design | `docs/NATIVE_WORKFLOW_EVALUATION.md` |

### Models tested

| Model | Harness | Dates | Status |
|---|---|---|---|
| DeepSeek-V4.1-Flash | DSH subagents | 2026-12-08/09 | Exploratory; ceiling |
| DeepSeek-V4.1-Flash | DSH headless | 2026-12-09 | One-eval smoke |
| Llama 3.1 8B | Cloudflare | 2026-12-09 | A/D, one sample |
| Llama 3.3 70B | Cloudflare | 2026-12-09 | One sample |
| Qwen2.5 Coder 32B | Cloudflare | 2026-12-09 | One sample; chart no response |
| Mistral Small 24B | Cloudflare | 2026-12-09 | One sample; review pilot |

## What the evidence supports

- The rendered harness executes and catches missing structure, contrast,
  dark-mode, forced-colours and reflow failures.
- The goose baseline reproduces two named defects; a surgical patch fixes them
  and preserves unrelated structure.
- Repairing two explicit DOM defects is a ceiling for every tested condition-D
  model. It is not a package differentiator.
- Generation is harder: confirmation tied at 11/14; charts separated models
  (12/19, 16/19, 17/19); common failures were target size, contrast, dark-mode
  completeness and reflow.
- In the 18-call review pilot, **no condition found both planted defects**, and
  every condition reported findings on the clean page.

## What is not established

- No statistically meaningful skill effect, model ranking, or package winner.
- No WCAG conformance or assistive-technology evidence.
- No token/API cost accounting for the page/review runs.
- The zivtech review condition was its **single-shot critic lane**, not the full
  Claude Code workflow.
- Only one model for the review pilot; three samples, two fixtures.
- The review pilot has no human precision adjudication yet.

## Open questions

1. Does zivtech's full native workflow find both defects where its single-shot
   lane did not?
2. Are the clean-page findings false positives, or valid issues outside the
   planted key?
3. Does a native build/retrofit workflow change the generation result?
4. Can we capture token/API usage and pass@k without adding a second harness?
5. Which track should be published first as a co-authored benchmark?

## Reproduction

### Refresh Cloudflare auth

```bash
cd /tmp
npm_config_cache=/tmp/npm-cache npx -y wrangler@latest login
npm_config_cache=/tmp/npm-cache npx -y wrangler@latest whoami
```

Do not paste the token into chat or commit it.

### Page and repair checks

```bash
node tests/test-page-evals.mjs
GOOSE_REPO=/path/to/record-a-goose-sighting node tests/test-goose-repair.mjs
```

### Report site

```bash
node scripts/build-reports.mjs
node tests/test-page-evals.mjs --case reports-site
```

Pages deploys `reports/site` through `.github/workflows/pages.yml`.

### Review scorer

```bash
node scripts/score-review.mjs \
  --response evals/review/results/cloudflare-2026-12-09/defective-control-1.md \
  --fixture check-answers-defective
```

## Decisions worth preserving

- Do not add a second preference skill, palette, simulator, observatory, CVD
  implementation or repair resolver. Canonical data stays upstream.
- Requirement-based checks beat implementation-specific checks. `main#main`,
  `.button` and exact heading wording marked correct pages as failures.
- A missing selector is a failed check, not a crash.
- A provider error with no response is “unavailable”, not 0/N.
- A review findings count is not quality; clean-page findings are a precision
  signal, not a score.
- A 62 KB native workflow cannot be evaluated by concatenating it into a 5 KB
  prompt and calling the result native.
- Do not publish a package's source or prompt text without its licence and the
  author's agreement.

## Cleanup performed

- Merged local branches deleted; only the open PR branch remains.
- Temporary external checkouts and prompt files are in `/tmp`, not the repo.
- No external skill text, token, account ID or credential is committed.
- The empty `reports/runs/` directory is removed.

## Next owner checklist

1. Get zivtech author review on PR #55 and the single-shot framing.
2. Adjudicate clean/unmatched findings; record precision.
3. Run the native zivtech workflow on the same fixtures and model.
4. Add token/usage capture, then 3–5 samples per cell.
5. Publish a **track-specific** result, not an overall ranking.
6. Agree and add the CC BY-SA 4.0 results licence with attribution.
