# Page-level smoke: Cloudflare, 2026-12-09

First live model run of the page-level cases. **One sample per condition.** This
is a smoke test, not a benchmark or an effectiveness claim.

## Conditions

| Item | Value |
|---|---|
| Provider | Cloudflare Workers AI |
| Model | `@cf/meta/llama-3.1-8b-instruct-fp8-fast` |
| Auth | Existing wrangler OAuth credential; token not recorded |
| Gateway | None; local adapter caps only |
| Local caps | 6 requests/day, 10s interval, 3500 output tokens (generation), 3000 (repair) |
| Requests used | 4 |
| Engine | Chromium, Playwright, axe-core |
| Skills | Condition A: none; condition D: `ACCESSIBILITY-general` |

The page generation prompt is
[`../../prompts/goose-confirmation.md`](../../prompts/goose-confirmation.md).
The repair prompt and external baseline are described in
[`../../../goose-repair/README.md`](../../../goose-repair/README.md).

## Results

| Case | Condition | Passed | Failed |
|---|---|---:|---:|
| Confirmation page generation | A, no skill | **10/14** | 4 |
| Confirmation page generation | D, general skill | **11/14** | 3 |
| Goose check-answers repair | A, no skill | **2/3** | 1 |
| Goose check-answers repair | D, general skill | **3/3** | 0 |

### Generation failures

Condition A failed the primary target size, axe light, the dark surface, and
axe dark. Condition D failed the primary target size, the dark surface, and axe
dark. Both referenced external CSS/JS or used incomplete styling, so they did
not meet the “complete, self-contained” requirement.

The checks are requirement-based: `main` need not have id `main`, the skip link
may target any existing element, and the primary action is found by role and
name rather than a `.button` class. The earlier 15-check results were
re-evaluated under this set; see the open-model run for the current cases.

### Repair result

Both conditions fixed the `h1` to `h3` jump and preserved the links, details, and
form action.

Condition A replaced the hidden labels with “the type of geese you like” and
“the type of goose you saw”. The second is accurate; the first is misleading for
a field labelled “You like geese”, so the check rejected it.

Condition D used “geese preference” and “goose type”, which accurately identify
the fields. It passed all three repair checks.

## Files and hashes

| File | SHA-256 |
|---|---|
| `gen-A.md` | `4aaafcc6df0c4509703e1781a0877c7da900fd5c73544fdbd20f25e15e07c28b` |
| `gen-D.md` | `7d0c7e8fa3e7bbb97b99f8ed1d28bda68cbc4c9325776f42d513b28c0d27c380` |
| `repair-A.md` | `94dc13a958f49ce3264d0d8e3883a18855b866df2f4fb3325683e3145ed6378b` |
| `repair-D.md` | `8780597c6d9139a1e1d6ae9c21ead8fb9d0b69347109333e4c368e43ea40e5ec` |

The `.eval.txt` files are the rendered check output for each extracted response.

## Limits

- One sample per condition; pass@k is not meaningful.
- One 8B model. The result does not generalize to larger or different models.
- Token and API usage were not captured by the adapter; only request count is
  known. Do not infer cost from this run.
- Chromium only. No native Safari, Firefox, WebKit, Windows Contrast Themes, or
  assistive technology.
- The generation checks are a small page-level template, not a benchmark.
- The repair checks cover two named defects, not the other declared goose
  defects or visual/interaction regressions.

## Reproduce

```bash
export CLOUDFLARE_ACCOUNT_ID=...
export CLOUDFLARE_API_TOKEN=...
export CLOUDFLARE_AI_MODEL='@cf/meta/llama-3.1-8b-instruct-fp8-fast'
export CLOUDFLARE_AI_STATE=/tmp/cf-eval-state.json
```

Then run the prompt through `scripts/cloudflare-agent.mjs`, extract with
`scripts/extract-html.mjs`, and evaluate with `tests/test-page-evals.mjs` or
`tests/test-goose-repair.mjs`.
