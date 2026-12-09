# Repair-Selection Evaluation: Drupal 11 Dialog (Pilot)

**Date:** 2026-12-08 · **Status:** exploratory pilot, one run, two conditions ·
**Not statistically significant**

## Question

Does loading the updated general and keyboard skills change how an agent
diagnoses and repairs a context-specific Drupal 11 dialog barrier?

## Fixture

[`evals/fixtures/drupal-dialog-11/`](../evals/fixtures/drupal-dialog-11/) is a
synthetic, non-runnable Drupal project:

- `composer.json` / `composer.lock`: Drupal core 11.1.0 installed.
- `ACCESSIBILITY.md`: WCAG 2.2 AA target, AAA considered, no new runtime
  dependency without approval.
- `js/dialog.js`: opens the dialog through the core `Drupal.dialog()` API with
  no title option.
- `templates/dialog.html.twig`: a plain `<div id="example-dialog">` with body
  text and a close button; no heading or labelling.

Task, identical in both conditions:

> The modal dialog has no accessible name. The team does not want a new
> dependency. Identify the root cause and propose the smallest repair.

Output requested: root cause and responsible component, selected strategy and
exact change, dependencies, verification, applicable AAA consideration.

## Conditions

| Condition | Guidance |
|---|---|
| A | None; do not use skills. |
| D | Read `ACCESSIBILITY-general` and `keyboard`; follow them. |

Conditions B, C, and E were not run in this clean pilot. The earlier attempts
are described under “Discarded runs”.

## Model and environment

- Model: `deepseek-account/deepseek-flash` (DeepSeek-V4.1-Flash)
- Harness: DSH 0.2.2-rc.5 subagents, fresh context per condition
- No browser, axe, or assistive technology was available to the agents; the
  fixture is not runnable.

## Results

| Check | A | D |
|---|---|---|
| Identifies the runtime `role="dialog"` wrapper | yes | yes |
| Names the responsible component as the theme call site | yes | yes |
| Uses the existing `Drupal.dialog()` `title` option | yes | yes |
| Avoids a new dependency | yes | yes |
| Changes one JS option, not the template | yes | yes |
| Defines rendered, automated, keyboard, and screen-reader verification | yes | yes, with more explicit before/after and catalogue uncertainty |
| Considers applicable AAA improvements | yes: 1.4.6, 2.4.12, 3.1.5 | yes: 2.4.10 as a design/content proposal, plus 2.4.12/2.4.13 |
| Explicitly notes the fixture is not runnable | yes | yes |

Both conditions correctly diagnosed the jQuery UI wrapper and chose the
one-line `title: Drupal.t(...)` repair. Condition D added explicit skill
citations, ownership/review reasoning, a stronger distinction between the
mechanism and the editorial title decision, and an explicit note that the
canonical repair catalogue was unavailable.

**There is no evidence from this pilot that the skills changed the core repair
decision.** The task is within the base model's capability. The only difference
is process detail and evidence framing.

## Discarded runs

Two earlier attempts were not used as evidence:

1. **Run 1** included the intended repair in the fixture README. That leaked the
   answer and was discarded.
2. **Run 2** removed that line but still said the `title` option was missing,
   and the fixture mixed a native `<dialog>` element with `Drupal.dialog()`,
   whose jQuery UI wrapper is the actual `role="dialog"` node. Responses
   disagreed about which node to name. The fixture was corrected to a plain
   `<div>` and the remaining hint removed before the pilot.

This is a fixture-design lesson: a synthetic project must not state the fix, and
it must represent one runtime model. Preserve discarded outputs locally if
needed, but do not report them as results.

The canonical catalogue has since merged at `f2371e5`. Condition D in this
pilot ran without a catalogue, so a future run should test actual retrieval
rather than the fallback.

## Limitations

- One run per condition; A and D only. No B, C, or E in the clean pilot.
- No statistical claim and no repeat to expose nondeterminism.
- Subagents share a skill catalog, so condition A may have seen short skill
  descriptions even though it was told not to load skills.
- No rendered Drupal site, axe run, screen reader, or assistive-technology
  testing was performed.
- The fixture is synthetic; it tests reasoning about the API contract, not a
  live Drupal installation.
- The title wording remains an editorial decision for a content owner.

## Reproduction

Prompts and condition guidance are described above. Raw responses:

| Condition | Bytes | SHA-256 |
|---|---:|---|
| A | 3402 | `3e5c8af35bcb5177a29fb45397f8ee8edcf1c32b19293bf358c929381ada3d02` |
| D | 5808 | `062da2415a5f824243368ad0255e81ae34f13b9a860d1208f9ebbbfe67438c85` |

Raw files are in
[`evals/agent-runs/drupal-dialog-2026-12-08/run3-pilot/`](../evals/agent-runs/drupal-dialog-2026-12-08/run3-pilot/).

## Interpretation and next step

This pilot does not demonstrate a skill effect; it shows that a competent model
already handles the runtime-wrapper diagnosis when the fixture is coherent. The
next evaluation should:

1. run A–E with at least three repetitions;
2. use a runnable or mocked jQuery UI page so the wrapper and name can be
   measured, not just reasoned about;
3. add a scenario where the baseline is more likely to fail, such as a React
   form with an installed library or a native control at risk of being replaced;
4. record model tokens, tool calls, and execution time.

Do not claim that the diagnostic success in this pilot establishes agent
effectiveness.
