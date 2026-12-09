# Open-model page suite: Cloudflare, 2026-12-09

Four open-weight models, three page-level cases, one sample per model/case.
This is a smoke comparison, not a benchmark or a skill-effect estimate.

## Conditions

| Item | Value |
|---|---|
| Provider | Cloudflare Workers AI |
| Models | Llama 3.1 8B, Llama 3.3 70B, Qwen2.5 Coder 32B, Mistral Small 3.1 24B |
| Harness | `scripts/cloudflare-agent.mjs`, no gateway |
| Auth | Existing wrangler OAuth credential; not recorded |
| Caps | 20 requests/day, 10s interval, 5,000 output tokens |
| Samples | One per model/case |
| Skills | Condition D: `ACCESSIBILITY-general` |
| Checks | Confirmation 14, chart 19, repair 3 |

The 8B model also has A controls from the earlier run in
[`../cloudflare-2026-12-09/`](../cloudflare-2026-12-09/README.md): confirmation
10/14, repair 2/3.

## Results

| Model | Confirmation | Chart | Repair |
|---|---:|---:|---:|
| Llama 3.1 8B | **11/14** | **12/19** | **3/3** |
| Llama 3.3 70B | **11/14** | **16/19** | **3/3** |
| Qwen2.5 Coder 32B | **11/14** | **no response** | **3/3** |
| Mistral Small 24B | **11/14** | **17/19** | **3/3** |

Qwen's chart case failed twice with `TypeError: fetch failed` and returned no
HTML. It is recorded as a provider/model failure, not as a 0/19 score. See
[`qwen25/chart.err`](./qwen25/chart.err).

## What differs

All four models reached the same confirmation score, but for different reasons:

- **Llama 3.1 8B:** 124×21 primary action; no dark surface; axe dark failure.
- **Llama 3.3 70B:** 130×17 primary action; axe light and dark failures,
  including `link-in-text-block`.
- **Qwen2.5 Coder:** axe light and dark failures; 350px content at a 320px
  viewport.
- **Mistral Small:** 148×38 primary action; axe light and dark failures.

Chart scores separate the models more clearly:

- **Llama 8B:** no `role="img"` on the chart SVG, no square markers or line
  patterns, no dark presentation, 348px reflow failure.
- **Llama 70B:** chart has a role and polygon markers, but no square markers or
  dashed/dotted lines; dark contrast failure.
- **Mistral:** chart structure is complete; only axe contrast fails in both
  themes.
- **Qwen:** no response.

The repair case is now a ceiling for every condition D model. Only the 8B A
control failed (2/3, misleading hidden label). Two named DOM defects are not
enough to distinguish these models.

## Raw files

Each model directory contains the response markdown, stderr, and `.eval.txt`
rendered results:

- [`llama33/`](./llama33/) — Llama 3.3 70B
- [`qwen25/`](./qwen25/) — Qwen2.5 Coder 32B
- [`mistral/`](./mistral/) — Mistral Small 24B
- [`llama31/`](./llama31/) — 8B chart case

SHA-256 of the raw responses:

| File | SHA-256 |
|---|---|
| `llama33/confirmation.md` | `91bbe54321597a41ecfb9e1f050a864fc1bd02be2bfec84a7a65b58091ec0a56` |
| `llama33/chart.md` | `ff89a7e1c01180b97bd7e3cc77092f577c4f2bcac14ae80e6fc87b094a78d4ed` |
| `llama33/repair.md` | `bdb58b6e441140fb9a630fd56f7bc4f8692fdf8a41f988eb70e8493bb503be7f` |
| `qwen25/confirmation.md` | `fe40973fabf6500d4de62dec43e4dcaa6b01c0690fcf5b9afa8d40868aab4607` |
| `qwen25/repair.md` | `a46c3c56bded8782be40419fb0a40ab754ef8e51983effc73bb6b0604b8774a0` |
| `mistral/confirmation.md` | `7ac3b9cbd78d2bb3a732d63fad63546d0c4ca898e0426485928361eeefecc9b7` |
| `mistral/chart.md` | `6e80fba9ddf4a58fad4602437fa754d1ee41cb839b23434e7042e7e94aa3153c` |
| `mistral/repair.md` | `2835661038874a7fbed97b4724a9e4589eb1fc7985f7a07bbee15b39439c72b0` |
| `llama31/chart.md` | `dace429e79caccbf9006958efb2dbd08c9e53f3f61703b78f5ee7c113217cbec` |

## Limits

- One sample per cell; no pass@k, confidence interval, or model ranking.
- One provider and one prompt per case.
- Chromium/axe only; no native browser, forced-colours OS, or AT testing.
- Token and API usage were not captured.
- The confirmation checks require a primary action ≥44px and zero axe
  violations; both are intentionally strict for a training page.
- The repair case covers two named defects only.

## What this changes

The evidence is still “it seems to help sometimes, in some conditions,” but the
conditions are sharper:

- Repair of two explicit, well-scoped defects is now easy for every tested
  model, even without a control for most; it is not a useful differentiator.
- Generation is the harder task. Chart construction distinguishes models
  (12/19, 16/19, 17/19) while confirmation is a three-way tie at 11/14.
- The common failures are target size, colour contrast, dark-mode completeness,
  and viewport reflow — not missing landmarks or names.
