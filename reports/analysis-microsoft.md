# What the Microsoft A11y LLM Eval report changes

Source: [A11y LLM Eval report](https://microsoft.github.io/a11y-llm-eval-report/),
[repository](https://github.com/microsoft/a11y-llm-eval). External benchmark;
**not run by this repository**.

## What it measured

- 8 models, 32 page-level prompt cases, 5 samples per case.
- Control, two instruction sets, and a “Building Accessible UI” skill.
- Automated checks: a curated axe-core set plus hand-written assertions.
- Generated with the GitHub Copilot SDK.

## Headline numbers

| Condition | Pass rate |
|---|---:|
| Control | 12% |
| Minimal instruction set | 37% (+24.8pp) |
| Basic instruction set | 60% (+48.5pp) |
| Skill, first turn | 82% |
| Skill, review turn | 86% (+74.6pp vs control; +5.6pp vs first turn) |

The review turn used about 11.6 API calls and 383k input tokens per sample,
versus 8.3 calls and 187k for the first turn. The report’s hardest case, a React
shopping home page in dark mode, had a 0% pass rate.

## What it supports

1. **Guidance can move generated accessibility substantially.** A 12% control
   to 60% instruction result is far larger than the ceiling effects in our
   earlier repair comparisons.
2. **A concise always-on baseline matters.** The 60% basic instruction versus
   37% minimal is a 23-point gap.
3. **A procedural skill can beat an instruction set.** 86% final versus 60% is
   a large difference, though the conditions are not isolated.
4. **Selective loading is plausible.** Guidance was 14–18% of input tokens in
   the skill turns; absolute context was still large.
5. **The review turn has a cost.** +5.6pp for roughly double the calls/tokens is
   not an automatic win.

## What it does not support

- **No WCAG conformance claim.** The authors say 100% means the sample passed
  the checks run, not that the page is conformant.
- **No assistive-technology evidence.** Axe and assertions are not screen-reader,
  keyboard-only, zoom, or forced-colours testing.
- **No direct comparison to this repository.** Different models, prompts,
  harness, scoring, date, and task set.
- **No universal model ranking.** The report itself shows large case-level
  variance and pass@k differences.
- **No proof that a skill caused the full lift.** Control, instruction, model,
  and skill conditions differ; the skill also adds many tokens.

## What our data adds

Our page-level smoke is much smaller (4 models, 3 cases, 1 sample), but it
shows a different shape:

- Repairing two explicit, well-scoped defects is a ceiling for every tested
  condition-D model.
- Generating a complete page is the harder task: confirmation scores are tied
  at 11/14, while chart scores separate models at 12/19, 16/19, and 17/19.
- The recurring failures are target size, contrast, dark-mode completeness,
  and reflow — not missing landmarks.
- A provider can fail a case entirely (Qwen chart returned no response), which
  must be recorded as a failure mode, not a score.

This makes the Microsoft report useful as **external evidence for the direction**
and as a warning about **task and sample design**, not as a benchmark our
numbers can be compared to.

## What the next evaluation should do

1. **At least 3–5 samples per cell.** Report pass@k and the spread, not a single
   pass rate.
2. **Capture usage.** Record API calls, input/output tokens, and provider
   Neurons so the review-turn cost can be compared.
3. **Separate generation from review.** Run generate-only and generate-plus-
   critic arms on the same prompts.
4. **Use the page cases that discriminate.** Chart generation and full-page
   confirmation are more informative than the two-defect repair.
5. **Add a harder repair case.** Pick a defect that requires interaction or
   state, not just two DOM substitutions.
6. **Keep the evidence labels.** Reference fixture, model response, rendered
   pass, and AT evidence are different things.
7. **Do not claim a model ranking** until the same model set, prompts, samples,
   and harness are used across the comparison.
