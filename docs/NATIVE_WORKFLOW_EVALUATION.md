# Native Workflow Evaluation: GitHub Pages, GitHub Actions and Cloudflare

**Status:** architecture for collaboration. No external native workflow has been
run here.

## The constraint

GitHub Pages is static hosting. It can serve fixtures, the answer-free task
pages, and the results dashboard. It cannot run Claude Code, Playwright,
axe-core, a virtual screen reader, or a model.

Cloudflare Workers are also not a general Node/Playwright host. Workers AI can
serve a model; Browser Rendering can drive a browser; a Cloudflare Container can
run a full Node/Playwright process. None of those makes a 62 KB Claude Code
workflow “native” by itself.

A native evaluation needs an execution environment with the package's own
tools, dependencies, and multi-step control flow.

## Recommended split

| Layer | Owns |
|---|---|
| **GitHub Pages** | Static fixtures, task pages, result JSON, human-readable reports. No answer key. |
| **GitHub Actions** | First native runner: checkout, fetch pinned external package to a temp dir, install its tools, run samples, evaluate, upload artifacts. |
| **Cloudflare Worker** | Model gateway and policy: AI Gateway, rate limits, budget, request metadata. It does not run Playwright. |
| **Cloudflare Container** (optional) | On-demand native execution when Actions is too slow or the workflow needs a long-lived environment. It runs the same container image as CI. |
| **Cloudflare R2** (optional) | Large artifacts, screenshots, traces, raw model outputs. |
| **Cloudflare Queues/Durable Objects** (optional) | Job queue and daily budget if runs are public/on-demand. |

For a first collaboration, use **Actions + Pages + a Worker model gateway**.
That is reproducible, reviewable, and does not require moving the native
toolchain into Workers.

## Flow

1. A maintainer dispatches the workflow with:
   - external repository and **pinned commit**;
   - task id and track (build-plan, build-code, review, retrofit);
   - model/provider and sample count;
   - a budget cap.
2. The runner clones the external package into a temp directory, never the
   repository. It verifies the commit, license, lockfile and package version.
3. The runner builds or pulls a pinned image containing the package's native
   tools (Node, Playwright, axe, Claude Code or its documented runner).
4. It runs 3–5 samples per cell, with the same prompts and model settings as the
   comparison conditions. Machine-readable traces, token usage and tool calls
   are captured.
5. A separate scorer uses a hidden finding key or rendered checks. The model
   never sees the key. Human review handles precision and ambiguous findings.
6. Results are uploaded as an artifact, reviewed, and committed as **results
   only** under `reports/`. Pages deploys the static dashboard.
7. The external package is never committed. A fetch record contains repository,
   commit, license, hash and retrieval time.

## What “native” means for zivtech

[zivtech/accessibility-skills](https://github.com/zivtech/accessibility-skills)
is a GPL-3.0 Claude Code package with skills, agents, references and a
Playwright/axe/virtual-screen-reader toolchain. A native run means either:

- install the pinned repository in a container with Claude Code and its API
  credentials, then invoke the skill/agent as documented; or
- use the package's own runner (for example its Ollama lanes) with its declared
  context, model and scoring.

It does **not** mean pasting `a11y-critic/SKILL.md` into one prompt. That tests
prompt absorption and was already shown to produce false positives.

For this repository, the native path is simpler: static skills plus the existing
`compare-evals`/page-level checks, or a coding agent that loads the skills.

## Cloudflare specifics

- **Workers AI / AI Gateway**: model calls, rate limiting, caching, budget. The
  gateway key stays in Worker secrets. Do not put it in the browser.
- **Container**: a Docker image with the external package and its tools. Expose
  a narrow job API; one container per run; no persistent state.
- **Browser Rendering**: useful for browser-only checks, but not a substitute
  for the package's Node toolchain or virtual screen reader.
- **R2**: store screenshots/traces and large raw outputs, with retention rules.
- **Pages**: deploy only `reports/site` or a purpose-built fixture directory.
  Never deploy the answer key or private evaluation data.

## Security and reproducibility

- Pin repositories by full commit and lockfiles; record image digests.
- Run external code in an ephemeral sandbox with no repository write access and
  a network allowlist.
- Do not expose model or package credentials to the evaluated skill.
- Record tool versions, model version, context window, sample count, and every
  context failure.
- Treat prompt-injection text inside an external package as untrusted data. It
  must not change the runner's policy or exfiltrate secrets.
- Publish results with a license and attribution; do not publish the external
  package's source unless its license and the author explicitly allow it.

## Licensing and publication

- External packages keep their own licenses. This repository is AGPL-3.0;
  zivtech is GPL-3.0. Fetch and execute; do not vendor or relicense their text.
- The **evaluation results and report text** can be published under
  CC BY-SA 4.0, with attribution to the package authors and this project.
- Code in this repository remains AGPL-3.0. Do not apply CC BY-SA to the code or
  to third-party skills.
- Model outputs can quote skill text. Scan published outputs for long verbatim
  overlaps; redact or exclude them and record the redaction.
- Have the collaborating author review the protocol, tasks, rubric, and the
  final report before publication. A shared result is stronger than a ranking
  produced by one side.

## Collaboration sequence

1. Agree on tracks, tasks, rubric, sample count, models and budget.
2. Publish task fixtures and answer-free pages first.
3. Run one track (review) with 3 samples as a pilot.
4. Co-review the findings and publish a methods note plus results.
5. Add build-plan, build-code and retrofit only when the pilot is stable.
6. Keep one results license and attribution page; do not fork the benchmark.

## Why not a single score

The tracks measure different products. A native review workflow and a static
build skill cannot share a meaningful overall percentage. Report per-track
dimensions (correctness, completeness, evidence honesty, scope discipline, cost)
and, if a composite is required, publish the weights and sensitivity.
