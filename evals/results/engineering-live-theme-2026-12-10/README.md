# Live baseline run: theme-aware website (2026-12-10)

**Status:** one exploratory live model run. Not a controlled comparison, not a
statistical result and not a conformance claim.

- Scenario: `theme-aware-website` contract 1.0.0.
- Condition: baseline (no accessibility guidance supplied in the prompt).
- Model: `deepseek-flash`, served through the DSH runtime. The version was not
  independently pinned.
- Harness: DSH 0.2.2-rc.5 subagents.
- Browser evaluation: Chromium via Playwright.
- Generated site: `site/` (home, about, contact, local CSS/JS/data).
- Prompt: `prompt.txt`; it is the scenario prompt plus isolation instructions.
  The executed prompt hash is recorded in `run.json`; the contract prompt hash is
  also recorded because the two differ.
- Result: **19 passed, 0 failed, 4 not tested, 1 inconclusive** by the implemented theme subset.
- Profile: `../../engineering/profiles/live-deepseek-flash-2026-12-10.json`.

The generated site passed the implemented checks for landmarks, language,
headings, names, contrast, reflow, target size, focus indicators, system
preference, explicit theme override, persistence after reload, forced-colours
visibility and reduced-motion duration. The remaining 11 contract requirements
were not tested by the evaluator.

## Limitations

- One run; no repeats, no comparison, no statistical claim.
- The model version was not independently pinned.
- The subagent was not sandboxed from the repository. It was instructed not to
  read evaluation contracts, fixtures, skills or docs, but the instruction was
  not enforced. Guidance leakage is possible.
- Only the implemented theme subset ran. The form evaluator was not applied.
- No screen-reader, assistive-technology, zoom-device or disabled-user testing.
- The site uses fictional content and a placeholder contact form. It is not a
  production service.

The generated files are model output and are retained as evidence, not as an
example to copy.
