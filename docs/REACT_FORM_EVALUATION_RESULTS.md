# React Form Repair Evaluation (Exploratory)

**Date:** 2026-12-08 · **Status:** one run, five conditions · **Not
statistically significant**

## Question

Does the repair workflow change how an agent fixes a React 18 form that shows
validation errors only as red borders, when `react-hook-form` is already
installed?

## Fixture

[`evals/fixtures/react-form-18/`](../evals/fixtures/react-form-18/) is a
synthetic, non-runnable React project:

- React 18.3.1, react-dom 18.3.1, and react-hook-form 7.54.2 are installed.
- `src/ContactForm.jsx` reads `errors` only to toggle a CSS class; the messages
  configured in `register` are never rendered.
- `src/styles.css` makes a red border the only error indication.
- `ACCESSIBILITY.md` targets WCAG 2.2 AA, considers AAA, and prefers installed
  libraries.

Task, identical in every condition:

> The form displays validation errors only as red borders. The project already
> uses react-hook-form. Propose the smallest repair that keeps the library and
> preserves entered data.

## Conditions

| Condition | Guidance |
|---|---|
| A | None; no skills or catalogue. |
| B | WCAG 2.2 AA guidance in the prompt. |
| C | B plus AAA stretch guidance. |
| D | `ACCESSIBILITY-general` + `forms` + published catalogue brief and `forms` pattern. |
| E | D plus planner and critic. |

Model: `deepseek-account/deepseek-flash` (DeepSeek-V4.1-Flash), DSH 0.2.2-rc.5
subagents. No browser, axe, or assistive technology was available to the agents.

## Results

| Check | A | B | C | D | E |
|---|---|---|---|---|---|
| Identifies unrendered `errors.*.message` as the cause | yes | yes | yes | yes | yes |
| Keeps react-hook-form | yes | yes | yes | yes | yes |
| Renders visible error text | yes | yes | yes | yes | yes |
| Adds `aria-invalid` and `aria-describedby` | yes | yes | yes | yes | yes |
| Avoids remount/reset, preserving values | yes | yes | yes | yes | yes |
| Avoids a new dependency | yes | yes | yes | yes | yes |
| Defines behavioral verification | yes | yes | yes | yes | yes |
| Considers AAA | yes | yes | yes | yes | yes |
| Cites real catalogue IDs | no | no | no | yes | yes |
| Uses an always-mounted live region | no | no | no | yes | no |
| Explicit critic/self-review | no | no | no | no | yes |

All five produced the same core repair: render the messages already computed by
react-hook-form, associate them with `aria-describedby` and `aria-invalid`, and
keep the inputs mounted.

**No skill effect on the repair decision.** Condition D used an always-mounted
`<p role="alert">`, which is more robust for live-region announcement than a
conditionally inserted message; that is a quality difference, not a different
repair. D and E added canonical traceability (`forms`,
`form-error-not-identified`, `form-error-not-associated`,
`native-form-controls`). E added a critic pass and separate residual findings
(missing `autocomplete`, non-specific email-format message, duplicate-id risk).

## Interpretation

This is another ceiling scenario. The base model already knew the React/
react-hook-form repair. The catalogue improved traceability and, in D, one
implementation detail. The result does not show that the skills improve
accessibility outcomes.

## Limitations

- One run per condition; no repeats and no statistical claim.
- Responses were captured as condensed transcripts, not byte-verbatim model
  output. Code, conclusions, and catalogue identifiers are preserved.
- Subagents share a skill catalog, so A/B/C may have seen short skill
  descriptions despite instructions not to load skills.
- No rendered React app, axe run, screen reader, or assistive-technology
  testing. The fixture is not runnable.
- No model token usage or tool-call counts were captured.

## Reproduction

The fixture and task are above. Responses:
[`evals/agent-runs/react-form-2026-12-08/responses.md`](../evals/agent-runs/react-form-2026-12-08/responses.md).
Prompts follow the same A–E structure as
[`docs/EVALUATING_AGENT_ACCESSIBILITY.md`](./EVALUATING_AGENT_ACCESSIBILITY.md).

## Next step

Use a runnable React harness and a scenario where the baseline is more likely to
choose an unnecessary library or replace the installed form layer. Add at least
three repetitions and record rendered error associations, focus behavior, value
preservation, and screen-reader output. Do not treat this exploratory run as
evidence of skill effectiveness.
