# AI Usage and Provenance

This repository contains **static agent instructions**, not a model or a hosted
AI service. Loading a skill does not call a model, send repository content to a
provider, or require an API key. The host agent decides which model runs and
under what terms.

Transparency matters in three separate places, and they should not be conflated.

## 1. Runtime AI

- A skill is a Markdown/JSON instruction file. It has no model endpoint, no
  embedded prompt-injection service, and no telemetry.
- The model, provider, context window, tools, and permissions are chosen by the
  environment that loads the skill.
- Skills must not claim that a particular model was used to produce a project's
  code or that a model's output is verified.
- Users are responsible for the provider's terms, data handling, retention, and
  acceptable-use policy.

## 2. Development assistance

The recent Beyond AA, repair-catalogue, and evaluation work in this repository
was implemented with **DeepSeek Harness (DSH) 0.2.2-rc.5**, model
**`deepseek-account/deepseek-flash` (DeepSeek-V4.1-Flash)**, under human
maintainer review. AI assistance was used for:

- drafting and editing skills, workflows, documentation, and tests;
- implementing the comparison harness and Cloudflare adapter;
- running exploratory agent evaluations and summarizing their outputs.

It was **not** used as a substitute for human approval of repository changes,
release decisions, or accessibility conformance claims. The maintainer remains
responsible for accepting or rejecting the work.

## 3. Evaluation AI

Exploratory evaluations recorded in this repository used:

| Model / provider | Harness | Used for | Evidence status |
|---|---|---|---|
| `deepseek-account/deepseek-flash` (DeepSeek-V4.1-Flash) | DSH 0.2.2-rc.5 subagents | Icon-button, Drupal 11, and React 18 comparisons | Raw or condensed outputs under `evals/agent-runs/`; one trial per condition; no assistive-technology testing |
| DeepSeek API key via DSH headless | `scripts/dsh-agent.sh` | Provider-neutral harness smoke run (one condition, one eval) | Completed, 100% stored-response assertions; not an effectiveness result |
| Cloudflare Workers AI (model chosen at runtime) | `scripts/cloudflare-agent.mjs` | Optional low-cost evaluation path | Adapter tested with a local mock only; **no live Cloudflare run recorded** |

The provider-neutral harness is documented in
[`docs/REAL_MODEL_EXECUTION.md`](./REAL_MODEL_EXECUTION.md) and the Cloudflare
path in [`docs/CLOUDFLARE_MODEL_EXECUTION.md`](./CLOUDFLARE_MODEL_EXECUTION.md).

## What "verified" means here

| Label | Meaning |
|---|---|
| Source-reviewed | A person or deterministic check reviewed the file or record. |
| Mock-tested | The adapter's request/response and budget behavior were tested against a local server, not the provider. |
| Completed run | The model returned a response under the recorded conditions. |
| Assertion pass | A stored response matched deterministic wording checks. It is not proof of reasoning, rendered behavior, or conformance. |
| Assistive-technology tested | A person used a screen reader or other AT. This repository has **no** such evidence for the exploratory runs. |

## Security and privacy

- Never commit API keys, tokens, account IDs paired with secrets, or session
  data. The launchers read secrets from environment variables only.
- Do not send source code, credentials, authenticated page content, or personal
  data to a model provider without authorization.
- Model outputs can contain incorrect APIs, fabricated citations, or unsafe
  code. Review them like any other untrusted contribution.
- Rotate a key if it appears in a shell history, log, chat transcript, or commit.

## Reporting a problem

If an AI-assisted change or evaluation claim is wrong, open an issue or pull
request with the file, the claim, the evidence, and the correction. Do not
silently rewrite a review record or a synchronization decision.
