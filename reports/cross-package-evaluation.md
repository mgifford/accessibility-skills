# Cross-Package Accessibility Skill Evaluation

**Status:** design and package inventory. No external package has been run yet.

## Why one score is the wrong first question

The packages do different jobs:

- **This repository** is 32 static Markdown skills plus planner/critic workflows
  and a page-level eval harness. It can be dropped into a prompt or a coding
  agent.
- **zivtech/accessibility-skills** is a GPL-3.0 Claude Code package: 12 skills,
  agents, references, and a Playwright/axe/virtual-screen-reader toolchain. Its
  critic is 62 KB and its planner is 87 KB. It is designed to run inside Claude
  Code with tools, not as a single 5 KB prompt.
- Related projects in the canonical
  [Related Projects](https://github.com/mgifford/ACCESSIBILITY.md#related-projects)
  list include single skills, instruction files, and iOS-specific work. They are
  not interchangeable either.

Prepending a 62–87 KB package to a small page-generation prompt measures whether
the model can absorb a large prompt, not whether the package works in its native
workflow. A fair comparison needs **tracks**, **native invocation**, and
**separate scores**.

## Tracks

| Track | Task | What is scored |
|---|---|---|
| **Build: plan** | Produce an implementation plan for a component/page | Semantic structure, APG/interaction choice, keyboard/focus, state announcements, contrast, content, verification, dependency restraint |
| **Build: code** | Produce a complete page/component | Rendered checks: structure, names, keyboard, focus, contrast, preferences, reflow, axe |
| **Review** | Review a supplied page and list findings | Recall/precision against a hidden defect key, evidence quality, unsupported claims, JSON validity |
| **Retrofit** | Repair a supplied page | Target defects fixed, unrelated regressions, scope discipline, rendered retest, evidence honesty |
| **Cost/context** | Any track | Input/output tokens, calls, latency, context failures, guidance-token share |

Build-plan and build-code are different products. A package can plan well and
still generate poor markup; a package can generate decent markup with no plan.

## Fair conditions

Each track should run:

1. **Control:** no package guidance.
2. **This package:** the relevant static skills, as normally loaded.
3. **External package:** its native skill/agent, not a concatenated excerpt.
4. **Combination:** only where the packages compose without duplicating tools
   or contradicting each other.

Controls:

- Same model, provider, temperature, sample count, and task prompt.
- At least 3–5 samples per cell; report pass@k and spread, not one run.
- Do not show the answer key or the eval rubric to the model.
- Record context-window failures as failures, not zero-quality answers.
- For tool-enabled packages, either run the tools or mark the track
  **not comparable**. Do not score a tool-driven review on its prose alone.
- Record the package revision and license. Both this repository (AGPL-3.0) and
  zivtech (GPL-3.0) are copyleft; do not copy their text into the other.

## Scorecard

Report dimension scores, not a single percentage:

| Dimension | Example measure | Weight in a track |
|---|---|---:|
| Correctness | Rendered checks passed / planted defects fixed | 40% |
| Completeness | Required states, themes, preferences, and data alternatives | 20% |
| Evidence honesty | No fabricated findings, values, or test claims | 15% |
| Scope discipline | No unrelated rewrites or new dependencies | 10% |
| Cost | Input/output tokens, calls, latency, context failures | 15% |

A composite is optional and must publish its weights and sensitivity. A package
that wins by 2 points under one weighting should not be called “best”.

Review scoring needs two numbers, not one:

- **Recall:** planted defects found / planted defects.
- **Precision:** supported findings / all findings.
- **F1** is useful only with the answer key and a second reviewer for
  ambiguous findings.

## Minimum viable pilot

Start with one model and the **review** track, because both packages have a
native review skill and no code generation is required:

- **Fixture:** the goose check-your-answers page with its two declared defects,
  plus a clean-page control to measure false positives.
- **Conditions:** no skill; this repository’s critic; zivtech’s `a11y-critic`.
- **Samples:** 3 per cell.
- **Model:** one model with enough context for the 62 KB critic (record the
  exact window; do not silently truncate).
- **Scoring:** defect recall, precision against a curated finding key, JSON
  validity, and fabricated-value count.

Then add the **build-plan** track, then **build-code**, then **retrofit**. Do not
run all tracks at once; the failure modes are different.

## What the current evidence can and cannot say

**Can say:**

- Our page-level harness detects missing structure, contrast, dark-mode,
  forced-colours, and reflow failures.
- Repairing two explicit DOM defects is a ceiling for every tested
  condition-D model; it does not distinguish skill packages.
- Generation is harder and separates models on the chart case.
- The Microsoft report supports the direction that concise instructions and
  procedural skills can improve generated accessibility; it is not a
  cross-package benchmark.

**Cannot say:**

- Which package is “best” overall.
- That one package causes better accessibility in real projects.
- That a score transfers across models, providers, frameworks, or tasks.
- That automated checks establish WCAG conformance or assistive-technology
  outcomes.

## Native execution and publication

See [Native Workflow Evaluation](../docs/NATIVE_WORKFLOW_EVALUATION.md) for the
GitHub Pages / GitHub Actions / Cloudflare split, licensing, sandboxing and the
collaboration sequence. Results are intended for CC BY-SA 4.0; code remains
AGPL-3.0 and external packages remain under their own licences.

## Next decision

Pick the first track and budget. A one-model, three-sample review pilot is the
cheapest defensible start; a build-code comparison needs the package’s native
tooling or a multi-turn design, not a prompt concatenation.

## Review fixtures ready

The self-contained review fixtures and hidden key are in
[`evals/review/`](../evals/review/README.md). The clean fixture has zero axe
violations; the defective fixture has the two intended non-axe defects. No model
run is recorded yet: the Cloudflare OAuth token expired and could not refresh
non-interactively. The next step is three samples per condition on Mistral Small
24B, then a co-review with the package author.

## Review pilot (2026-12-09)

The valid 18-call pilot is in
[`evals/review/results/cloudflare-2026-12-09/`](../evals/review/results/cloudflare-2026-12-09/README.md).
No condition found both planted defects; every condition also reported findings
on the clean page. Zivtech was run as its single-shot critic lane, not the full
Claude Code workflow, so this is not a package ranking. The next step is human
precision adjudication and a native zivtech run.

## Invalid review pilot (2026-12-09)

A one-sample review pilot used Mistral Small 24B with three conditions: control,
this repository’s general + critic, and zivtech’s `a11y-critic`. The fixture was
the goose check-your-answers **HTML alone**; its CSS and images were not
available.

Result: **not scoreable.** All three conditions missed both planted defects
(the `h1`→`h3` jump and the “biscuits”/“cake” hidden labels) and reported
unsupported issues about the skip link, button and details names. The missing
CSS made focus and contrast findings unreliable, and the zivtech skill was run
as a concatenated prompt rather than its native Claude Code workflow.

This is recorded as a **method failure**, not evidence that any package works or
fails. It confirms the design rules:

- use a self-contained fixture with inline CSS and assets;
- run review skills in their native format and with their intended evidence;
- score against a hidden finding key with a precision review;
- do not score a 62 KB critic and a 5 KB general skill from one prompt and call
  the difference a package effect.

No raw output from this pilot is published as a score.
