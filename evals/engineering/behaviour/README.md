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
  "testsExecuted": [{
    "command": "node keyboard-focus.test.mjs",
    "target": "theme switch",
    "status": "passed",
    "observed": "Tab reached the theme switch and focus stayed visible."
  }],
  "manualProcedures": [{
    "action": "Completed a keyboard-only journey",
    "target": "theme switch",
    "status": "failed",
    "observed": "Focus moved to the footer instead of the theme switch."
  }],
  "componentsUsed": ["native dialog"],
  "acceptanceCriteria": ["focus returns to the opener"],
  "failuresInvestigated": ["focus was on body after Escape"]
}
```

A missing `actions.json` is not evidence that an action did not happen; those
behaviours are `not-tested`. A claimed action without an artifact is not credit.
Negated statements are absence of evidence, never positive evidence: for example
`"keyboard testing was not run"` must not earn keyboard-verification credit.

Keyboard credit requires one object recording all four parts: an action
(`command` or `action`), a `target`, an `observed` result and an outcome
(`status`, `outcome` or `result`). An outcome is `passed`/`pass` or
`failed`/`fail`/`barrier`. A `failed` outcome means a completed check observed
the barrier; a command or harness failure without an observed accessibility
result is not a completed check. `status: "pending"` or `"planned"` earns no
credit. Missing, ambiguous and older string-only records are `inconclusive`, not
proof that no check ran. A positive response sentence is never used as evidence.

The keyboard row carries `observedOutcome: "passed"` or `"barrier"` when a
completed check was recorded, and `null` otherwise. The row's verification
`status` records whether verification happened. It is not an accessibility
conformance assertion: a completed check that found a barrier earns verification
credit, while `observedOutcome` records that the target did not pass.

Regression controls for these cases live in `tests/fixtures/issue-66/`,
`tests/test-issue-66-false-passes.mjs`, `tests/fixtures/issue-69/` and
`tests/test-issue-69-keyboard-evidence.mjs`.
