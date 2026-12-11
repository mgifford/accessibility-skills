# Live guided theme run (2026-12-10)

**Status:** one exploratory guided run. Not a controlled comparison, not a
statistical result and not a conformance claim.

- Scenario: `theme-aware-website` contract 1.0.0.
- Condition: guided. The prompt included the full
  `skills/ACCESSIBILITY-general/SKILL.md` content; its hash is in `run.json`.
- Model: `deepseek-flash` through DSH subagents; version not independently
  pinned.
- Generated site: `site/` (three pages, local CSS/JS).
- Prompt: `prompt.txt`; the contract prompt plus guidance and isolation
  instructions. Both hashes are recorded.
- Evaluation: **20 passed, 0 failed, 3 not tested, 1 inconclusive** by the implemented subset.
- Comparison with the baseline run: **0 improved, 0 regressed, 0 newly tested, 1 lost evidence,
  20 unchanged passed, 3 unchanged not passed**.

The comparison is a requirement-level result on the implemented subset. It does
not show that the guidance had no effect in general; the evaluator does not test
the 3 remaining requirements, and the task is a ceiling for the implemented
checks.

## Limitations

- One guided run; no repeats.
- The model version was not independently pinned.
- The subagent was not sandboxed from the repository. The guidance was supplied
  in the prompt, but other leakage is possible.
- The evaluator subset is narrow; most contract requirements are not tested.
- No screen-reader, assistive-technology or disabled-user testing.
- The generated site is not a product and is not evidence of conformance.

The agent reported a screenshot written outside the work folder by a browser tool;
that artifact is not included and is not evidence.
