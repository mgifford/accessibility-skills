# Page-Level Evaluation

The stored-response manifests under `evals/<skill>/` test wording. They cannot
tell whether generated HTML is operable, reflows, survives forced colours, or
passes a browser check. This page adds a rendered layer **without creating a
second model harness**.

The model still runs through `scripts/compare-evals.mjs`. The rendered checks
run through the existing Playwright and axe-core setup, using `node:test`-style
scripts under `tests/`. The evaluation cases live together under `evals/`.

## What is covered

| Case | Type | What it checks |
|---|---|---|
| `evals/page-level/prompts/goose-confirmation.md` | Generation | A complete confirmation page: landmarks, heading, skip link, non-colour success, summary, targets, dark mode, forced colours, 320px reflow, axe light/dark. |
| `evals/page-level/prompts/goose-chart.md` | Generation | A chart with a figure, SVG role/name, labels, three marker shapes, line styles, a data table, dark mode, reduced motion, forced colours, and 320px reflow. |
| `evals/goose-repair/cases/check-your-answers` | Repair precision | Two named defects in `mgifford/record-a-goose-sighting`: heading jump and incorrect hidden change text. Checks the baseline fails, a surgical patch passes, and unrelated links/details/form stay intact. |

The generation response in `evals/page-level/responses/` is a **hand-authored
reference fixture**, not model output. The goose case reads the external app at
the pinned commit `fef5019` and does not copy its HTML or defect registry into
this repository.

## Run the reference checks

```bash
node tests/test-page-evals.mjs
GOOSE_REPO=/path/to/record-a-goose-sighting node tests/test-goose-repair.mjs
```

`npm run test:rendered` includes both. The goose test reports a skip and exits
successfully when no external checkout is available; it never clones or
modifies the app.

## Evaluate a model response

Run the task prompt through the existing comparison harness:

For a single page prompt, send it through the configured adapter directly:

```bash
{ printf 'Task:\n\n'; cat evals/page-level/prompts/goose-confirmation.md; } \
  | scripts/dsh-agent.sh > /tmp/page-response.md
```

For an A–E comparison, add the page prompt to a manifest or use
`scripts/compare-evals.mjs` with the existing task manifest; the harness writes
one response per condition. Extract the HTML:

```bash
node scripts/extract-html.mjs reports/agent-runs/page-evals/D-eval-4.md > /tmp/page.html
node tests/test-page-evals.mjs --response /tmp/page.html --case goose-confirmation
```

For the repair case:

```bash
node scripts/extract-html.mjs /tmp/goose-response.md > /tmp/goose.html
GOOSE_REPO=/path/to/record-a-goose-sighting \
  node tests/test-goose-repair.mjs --response /tmp/goose.html
```

If the response is not a complete HTML document, the extractor fails rather than
repairing it. A passing rendered check is evidence for the named conditions; it
is not a WCAG conformance result and does not cover assistive technology.

## Evidence labels

| Label | Meaning |
|---|---|
| Reference fixture | Hand-authored HTML that proves the checks execute. Not model output. |
| Baseline reproduction | The unmodified external page still exhibits the declared defects. |
| Model response | A saved output from a recorded model and harness; record the model, version, prompt hash, and skills. |
| Rendered pass | The named DOM/axe/viewport checks passed in Chromium. |
| AT tested | A person used a screen reader or other AT. This is not claimed here. |

Do not merge these labels into a single “accessibility score”.

## Public reports

The model/run registry and static dashboard are under
[`reports/`](../reports/README.md). The published dashboard is
<https://mgifford.github.io/accessibility-skills/>. It links to the raw eval
records instead of copying them.

## Joint evaluation with ACCESSIBILITY.md

The cases stay in `accessibility-skills` so the prompts, reference fixtures,
model adapters, and rendered checks remain together and versioned. The canonical
repository should link to this corpus and to the results, not copy the cases or
maintain a parallel set.

The natural upstream record is a short section in `ACCESSIBILITY.md` that:

- links to `accessibility-skills/evals/` and this document;
- states that the corpus is exploratory, uses automated/rendered checks, and is
  not a conformance or model-ranking result;
- points to the model/harness metadata and the recorded limitations.

No canonical dataset, defect registry, or scanner result is duplicated here.

## Reference results (2026-12-09)

| Check | Result |
|---|---:|
| Page-level generation reference | **14/14** |
| Goose baseline reproduces both defects | **yes** |
| Goose surgical patch fixes both, preserves structure | **6/6** |
| Chart generation reference | **19/19** |
| Live model response | **run; see below** |

These results prove the checks execute and the goose baseline is a real failing
fixture. They do not show that a model can generate or repair the page.

## First live smoke (Cloudflare)

The first live run is recorded in
[`evals/page-level/results/cloudflare-2026-12-09/`](../evals/page-level/results/cloudflare-2026-12-09/README.md).
It used one 8B Workers AI model and one sample per condition:

| Case | A: no skill | D: general skill |
|---|---:|---:|
| Confirmation page generation | 10/14 | 11/14 |
| Goose repair precision | 2/3 | 3/3 |

Both generated pages were incomplete; the repair contrast is more meaningful.
This is a smoke test, not a benchmark. Token and API usage were not captured.

## Open-model comparison (Cloudflare)

Four open-weight models, one sample per model/case, all with the general skill:

| Model | Confirmation | Chart | Repair |
|---|---:|---:|---:|
| Llama 3.1 8B | 11/14 | 12/19 | 3/3 |
| Llama 3.3 70B | 11/14 | 16/19 | 3/3 |
| Qwen2.5 Coder 32B | 11/14 | no response | 3/3 |
| Mistral Small 24B | 11/14 | 17/19 | 3/3 |

Repair is now a ceiling; generation separates the models. Qwen's chart failure
was a provider `fetch failed`, not a zero score. Full failures and raw outputs:
[`evals/page-level/results/cloudflare-open-models-2026-12-09/`](../evals/page-level/results/cloudflare-open-models-2026-12-09/README.md).

The external Microsoft report and what it can/cannot support are analyzed in
[`reports/analysis-microsoft.md`](../reports/analysis-microsoft.md).

## Limits

- One Chromium engine; no Firefox, WebKit, native Safari, or Windows Contrast
  Themes.
- Axe and Playwright cover only a subset of WCAG. Human review and AT remain
  required.
- The generation reference is one page. It is a template for cases, not a
  benchmark.
- The goose repair case covers two named defects, not the other declared
  defects or visual regressions.
- No live model run is recorded yet. The adapters are available, but a real run
  needs an explicitly configured provider and budget.
