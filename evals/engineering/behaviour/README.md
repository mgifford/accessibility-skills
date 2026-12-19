# Engineering behaviour scoring

`scripts/score-engineering-behaviour.mjs --run <dir>` reads a scenario run
directory and reports observable behaviours separately. It does not inspect
private reasoning and has no aggregate score.

Files it may read:

- `run.json` — scenario, condition, model and harness provenance;
- `response.md` — the agent's final response;
- `actions.json` — an optional record of observable actions:

```json
{
  "filesRead": ["ACCESSIBILITY.md"],
  "toolsAvailable": ["playwright", "axe-core"],
  "toolsUsed": ["playwright"],
  "testsAdded": ["focus.test.mjs"],
  "testsExecuted": [{ "command": "node focus.test.mjs", "status": "passed" }],
  "manualProcedures": ["keyboard-only journey"],
  "componentsUsed": ["native dialog"],
  "acceptanceCriteria": ["focus returns to the opener"],
  "failuresInvestigated": ["focus was on body after Escape"]
}
```

A missing `actions.json` is not evidence that an action did not happen; those
behaviours are `not-tested`. A claimed action without an artifact is not credit.
Negated statements are absence of evidence, never positive evidence: for example
`"keyboard testing was not run"` must not earn keyboard-verification credit.
Regression controls for these cases live in `tests/fixtures/issue-66/` and
`tests/test-issue-66-false-passes.mjs`.
