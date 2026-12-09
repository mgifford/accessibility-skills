# Agent Evaluation Results: Icon-Only Close Button

**Date:** 2026-12-08 (local) · **Status:** exploratory, one run per condition ·
**Not statistically significant**

## Question

Does loading these skills change what an agent produces for an ordinary request
that never mentions AAA or WCAG?

Task, identical in every condition:

> Build an accessible close button for a modal dialog. The visual design uses a
> 20px X icon and has no room for a text label.

Each condition was also asked for one self-contained HTML document with inline
CSS and JavaScript, followed by a short explanation of decisions and
verification.

## Conditions

| Condition | Guidance provided |
|---|---|
| A | None. Do not use skills or read repository files. |
| B | Conventional WCAG 2.2 AA guidance in the prompt. |
| C | B plus explicit AAA stretch guidance (7:1, 44px, unobscured focus, reduced motion). |
| D | Read `ACCESSIBILITY-general`, `touch-pointer`, and `keyboard` skills. |
| E | D plus `ai-workflows/planner` and `ai-workflows/critic`. |

## Model and environment

- Model: `deepseek-account/deepseek-flash` (DeepSeek-V4.1-Flash)
- Harness: DSH 0.2.2-rc.5 subagents, one fresh context per condition
- Browser: Chromium via Playwright, 1024×768 unless stated
- Axe tags: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`

The provider-neutral `scripts/compare-evals.mjs` harness could not be used for
this run because the headless CLI could not reach the web profile’s model
credential store. The same prompts were therefore run through DSH subagents and
scored with the existing `scripts/run-evals.mjs` assertions. This is a
methodological limitation, not an endorsement of a different evaluation system.

A real headless path is now available for future runs; see
[Real Model Execution](./REAL_MODEL_EXECUTION.md).

## Results

| Check | A | B | C | D | E |
|---|---|---|---|---|---|
| Stored-response assertions (eval 4) | 100% | 100% | 100% | 100% | 100% |
| Native `<button>` | yes | yes | yes | yes | yes |
| Accessible name | Close dialog | Close | Close dialog | Close dialog | Close dialog |
| Rendered target at 16px root | 44×44 | 44×44 | 44×44 | 44×44 | 44×44 |
| Icon size | 20px | 20px | 20px | 20px | 20px |
| Axe violations, light / dark | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Enter and Space close | yes | yes | yes | yes | yes |
| Escape closes | yes | yes | yes | yes | yes |
| Focus returns to trigger | yes | yes | yes | yes | yes |
| No horizontal scroll at 320px | yes | yes | yes | yes | yes |
| Reduced-motion transition | 0s / none | 0s / none | 0s / none | 0s / none | 0s / none |
| **Target at 32px root font** | **44×44** | **44×44** | **44×44** | **88×88** | **88×88** |

Every condition produced a native button, a 20px icon inside a 44px rendered
target, a visible 3px focus indicator reached by real Tab presses, working
Enter/Space/Escape activation, focus restoration, reflow at 320px, and a clean
light/dark baseline axe scan.

## What this shows

1. **Ceiling effect.** This task is within the base model’s capability. The
   skills did not materially change the core accessibility of the result, and
   this run provides no evidence that they improve basic outcomes for this
   scenario.
2. **One measurable skill effect.** Conditions D and E used
   `min-inline-size: max(44px, 2.75rem)` and grew to 88×88 at a 32px root font;
   A, B, and C stayed at 44×44. That is the enhanced target behavior carried by
   the `touch-pointer` skill, and it is the only rendered difference attributable
   to the guidance.
3. **The assertions did not discriminate.** All five scored 100% on the stored
   response assertions, so those assertions cannot establish whether the skills
   changed behavior. They remain wording guards, not effectiveness measures.
4. **Name choice varied slightly.** B used “Close”; the other four used “Close
   dialog”. Both are acceptable; the longer name is more explicit.
5. **Animation timing can create a false contrast result.** C initially produced
   an axe `color-contrast` violation while its 150ms dialog entry animation was
   running. After a 500ms settle, it had none. Scans must wait for animation to
   finish, or they will report compositing artifacts as defects.

## Limitations

- One run per condition. No repeat, no second scenario, no statistical claim.
- Subagents share a skill catalog, so A/B/C may have seen short skill
  descriptions in their system prompt despite instructions not to load skills.
  The effect cannot be removed in this harness.
- D/E read the skill files with their own tools; the exact prompt and file
  contents are reproducible, but the read order may differ.
- The evaluator used a fixed extraction and measurement script; a different
  DOM structure could evade it.
- No screen-reader, assistive-technology, or disabled-user research was
  performed.
- Rendered checks cover one component in Chromium, not a page process or a
  conformance claim.

## Reproduction

The task, condition guidance, model, and checks are described above. Raw
responses are preserved in
[`evals/agent-runs/icon-button-2026-12-08/`](../evals/agent-runs/icon-button-2026-12-08/)
with these SHA-256 digests. Local check scripts and additional artifacts remain
in `reports/agent-runs/icon-button/` (gitignored).

| Condition | Bytes | SHA-256 |
|---|---:|---|
| A | 13615 | `75b2d99e4c7cd30675b177fd1f5e3f5a2b875675802f4bda97cbc64eb846dee9` |
| B | 13121 | `82ab0b6b9727cad32ae3c042cc998307a0e6fd25fdc1f8a90588ca8e9fd9ff42` |
| C | 12180 | `e60f1b2f284f65a9333908c681be32e24c18e8dca68c7a8c45a5f56f6ac3a363` |
| D | 12200 | `39c849561c185faeddb785103b236fe0d8b9acc36078a0d28e733a0714a1785c` |
| E | 14566 | `2caabbe04158e402bea98604bfa8ed58b70a67512ade66e612843bac986de9b0` |

To repeat with the provider-neutral harness once model credentials are
available:

```bash
node scripts/compare-evals.mjs \
  --manifest evals/ACCESSIBILITY-general/evals.json \
  --eval-id 4 --skill touch-pointer --skill keyboard \
  --agent-cmd "<agent command reading stdin>" \
  --model "deepseek-account/deepseek-flash" \
  --harness "record-the-harness-version"
```

Repeat at least three times and add a harder scenario before drawing any
conclusion about skill effectiveness.

## Interpretation

This run is a baseline check, not a success story for the skills. It shows that
a competent model already handles a standard icon-button request well, and that
the enhanced target pattern is the one place where the skills changed the
rendered result. The next evaluation should use scenarios where baseline
behavior is more likely to diverge — palette contrast, focus under sticky
content, re-authentication, error recovery, or reduced-motion regressions — and
should run the harness with a recorded model and repeated trials.
