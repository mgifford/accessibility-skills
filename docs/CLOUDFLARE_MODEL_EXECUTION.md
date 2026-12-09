# Cloudflare Workers AI Execution

This is a low-cost alternative to the DeepSeek headless path. It uses
Cloudflare Workers AI's OpenAI-compatible Chat Completions endpoint, optionally
through AI Gateway for server-side rate limiting and caching.

The adapter is implemented and mock-tested. **No live Cloudflare call has been
recorded** in this repository; the first real run requires your account and a
least-privilege API token.

## Why use AI Gateway

Use AI Gateway even if you call Workers AI directly. It gives you:

- a server-side rate limit that returns `429` instead of spending more;
- request analytics and logs;
- optional response caching (disable it for comparisons, because repeated
  identical prompts would otherwise return the same answer);
- one place to change the gateway or provider without editing the adapter.

## 1. Account and token

1. Find your **Account ID** in the Cloudflare dashboard.
2. Create an API token with the narrowest Workers AI permission that lets the
   token run inference. Add AI Gateway read/edit only if you will configure the
   gateway through the API.
3. Do not put the token in a repository file, shell history, or CI log.

## 2. Create the gateway and rate limit

In the dashboard: **AI > AI Gateway > Create gateway** (for example,
`accessibility-skills-eval`). Then open **Settings > Rate-limiting** and set a
conservative limit, for example:

- 6 requests per 60 seconds;
- sliding window.

The same settings can be set with the AI Gateway API using
`rate_limiting_interval`, `rate_limiting_limit`, and
`rate_limiting_technique`. The gateway applies the limit to every request that
names it. See the Cloudflare rate-limiting documentation for the current
parameter names and dashboard behavior.

## 3. Choose a cheap model

Workers AI includes **10,000 Neurons per day** at no charge; above that,
usage is billed per 1,000 Neurons. Daily limits reset at 00:00 UTC. Some
frontier models require a paid plan or prepaid credits, so start with a model
that is available on the Workers Free plan.

Reasonable first choices:

| Model | Why |
|---|---|
| `@cf/meta/llama-3.1-8b-instruct-fp8-fast` | Cheap, fast, adequate for structured comparisons |
| `@cf/meta/llama-3.2-3b-instruct` | Cheapest practical option for smoke tests |

Check the current model catalogue and pricing before relying on one. A long
skill prompt is mostly input tokens; output length is the easiest cost lever.

Approximate cost: at 4,119 Neurons per million input tokens and 34,868 per
million output tokens (the 8B fast model at the time of writing), a request with
10,000 input tokens and 1,000 output tokens uses about **76 Neurons**. The free
daily allocation is roughly 130 such requests. Confirm the current rates; they
change.

## 4. Run it

```bash
export CLOUDFLARE_ACCOUNT_ID="..."
export CLOUDFLARE_API_TOKEN="..."
export CLOUDFLARE_AI_MODEL="@cf/meta/llama-3.1-8b-instruct-fp8-fast"
export CLOUDFLARE_AI_GATEWAY_ID="accessibility-skills-eval"

# No network call; prints a redacted plan.
node scripts/cloudflare-agent.mjs --dry-run <<< "Build an accessible dialog."

# One harness condition, one eval.
node scripts/compare-evals.mjs \
  --manifest evals/ACCESSIBILITY-general/evals.json \
  --eval-id 4 --condition A \
  --agent-cmd "scripts/cloudflare-agent.mjs --max-requests-per-day 20 --min-interval-ms 10000 --max-output-tokens 600" \
  --model "$CLOUDFLARE_AI_MODEL" \
  --harness "Cloudflare Workers AI via AI Gateway" \
  --out-dir reports/agent-runs/cloudflare-smoke
```

The adapter:

- sends one non-streaming chat completion;
- sets `temperature: 0` and `max_tokens` from `--max-output-tokens`;
- adds `cf-aig-gateway-id` when `CLOUDFLARE_AI_GATEWAY_ID` is set;
- enforces a local daily cap, minimum interval, and output cap;
- does not retry a `429`;
- never prints the token.

## Local budget defaults

| Guard | Default | Suggested conservative |
|---|---:|---:|
| Requests per UTC day | 40 | 10–20 |
| Minimum interval | 5,000 ms | 10,000 ms |
| Output tokens | 800 | 400–600 |

The local guards are a second layer. The AI Gateway limit is authoritative and
applies across processes and machines.

## What is not covered

- The adapter is mock-tested only; a live Cloudflare request is outstanding.
- It calls the OpenAI-compatible endpoint, not every Workers AI model or
  feature. Some models use different request shapes.
- Model quality on long accessibility prompts is unknown. A cheap model may
  not follow the skills reliably; that is an evaluation question, not an
  assumption.
- The harness still checks saved wording, not rendered behavior, assistive
  technology, or WCAG conformance.
- Cloudflare's terms, data retention, and model availability are outside this
  repository's control.

## Transparency

The skills are static prompt files; this adapter is only an evaluation tool.
See [`docs/AI_USAGE.md`](./AI_USAGE.md) for what AI was used to develop and
evaluate the skills, and what "verified" means here.
