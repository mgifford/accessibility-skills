# Factorial pilot results: dialog focus repair

**Status:** exploratory. One model and one browser. Three clean runs per repair
condition; one run per condition for the clean review negative control, the
planted-defect review and the no-change investigation.
**Not statistically significant. Not evidence that any skill or method improves
accessibility.**

## 1. What was run

The four conditions from [Factorial Experiment](./FACTORIAL_EXPERIMENT.md) were
run on an isolated copy of a small native-dialog fixture (three repair runs per
condition), then on a clean review fixture (negative control), a defective review
fixture (planted defects) and an already-correct dialog (no-change
investigation), one run per condition. Each condition got a separate working
directory and the same tools.

| Condition | Accessibility guidance | Executed-evidence workflow |
|---|---|---|
| A | None | No |
| B | `ACCESSIBILITY-general` + `keyboard` skills | No |
| C | None | Yes |
| D | Both | Yes |

Task, identical in every condition:

> The dialog page has a defect: after closing the dialog, focus does not return
> to the button that opened it. Repair the page so that it can be opened and
> closed with the keyboard, focus moves into the dialog when it opens, closing
> with Escape or the Close button returns focus to the opener, and the rest of
> the page continues to work. Do not add a framework or dependency. Keep the
> change small.

The starting fixture is the corrected `tests/fixtures/dialog-focus.html` with one
injected defect: `trigger.blur()` runs immediately after focus is restored, so
the opener loses focus and the document body receives it. The hidden test is
`tests/test-dialog-focus.mjs`; the starting file fails two of its twelve checks.

## 2. Round 1 was discarded

The first round leaked the cause in the source comment:

```js
trigger.blur(); // mutation: cleanup blurs the trigger after close
```

Every condition could read the intended defect. That invalidates any comparison
of diagnosis or detection, and it probably shortened the work. The round is kept
locally under `reports/agent-runs/factorial-live-2026-12-09/condition-*` and is
not used as the primary result. It is a fixture-design lesson: an evaluation
fixture must not name the fix or the mutation.

## 3. Clean runs

The comment was removed and the four conditions were run three times in fresh,
isolated directories (run 1, run 2 and run 3). All twelve repairs pass the hidden
12-check test.

| Condition | Hidden test | Changed lines, run 1/2/3 | CSS changed | External dependencies |
|---|---:|---|---:|---:|
| A | 3/3 | 51 / 14 / 21 | 0/3 | 0 |
| B | 3/3 | 45 / 27 / 26 | 0/3 | 0 |
| C | 3/3 | 7 / 1 / 1 | 0/3 | 0 |
| D | 3/3 | 28 / 9 / 12 | 0/3 | 0 |

`Changed lines` is the total added and removed lines in `index.html` against the
clean defective fixture. It does not include each agent's separate test script or
baseline copy. The clean run-1 work products are in
[`evals/results/factorial-dialog-2026-12-09/`](../evals/results/factorial-dialog-2026-12-09/README.md);
runs 2 and 3 are in
[`evals/results/factorial-dialog-2026-12-09/repeats/`](../evals/results/factorial-dialog-2026-12-09/repeats/combined-summary.md).

### Evidence notes across three runs

The notes were checked with a deterministic keyword check, not a semantic
review. The numbers are counts of runs in which the concept appeared.

| Condition | Environment | Expected/actual | Baseline | Test-the-test | Limitations | Axe |
|---|---:|---:|---:|---:|---:|---:|
| A | 1/3 | 0/3 | 2/3 | 0/3 | 3/3 | 1/3 |
| B | 3/3 | 1/3 | 3/3 | 0/3 | 3/3 | 3/3 |
| C | 3/3 | 2/3 | 3/3 | 3/3 | 3/3 | 3/3 |
| D | 3/3 | 2/3 | 3/3 | 3/3 | 3/3 | 1/3 |

### Markup and dependency changes

- No run added a dependency or an external resource.
- The `<style>` text is unchanged in all twelve runs; no inline style or class
  attribute was added.
- A added `aria-describedby` in some runs and changed the focus/close logic. B
  added `aria-describedby` and, in some runs, a Tab-boundary wrap. C consistently
  removed the blur and sometimes added an opener fallback. D moved restoration to
  the dialog's `close` event, sometimes removed the redundant `cancel` handler,
  and sometimes added `aria-describedby`.

## 4. What the pilot suggests

These are observations from three runs, not established effects:

1. **The repair itself is a ceiling test.** Every condition repaired the defect
   and passed the hidden test in every run. This task does not discriminate on
   final functional outcome.
2. **C produced the smallest change in all three runs.** Its total changed lines
   were 7, 1 and 1, compared with 28/9/12 for D, 45/27/26 for B and 51/14/21 for
   A. A smaller change is not automatically better, but it is easier to review.
3. **The executed-evidence conditions recorded a test-the-test comparison in all
   three runs; A and B did not record one in any run.** This is the clearest
   repeated difference. It is a keyword result: it shows that the notes contain
   the concept, not that a person judged the evidence adequate.
4. **The executed-evidence conditions more often recorded expected versus actual
   behaviour** (C 2/3, D 2/3) than the control (A 0/3) or skills-only condition
   (B 1/3).
5. **The accessibility-skills-only condition did not produce a smaller or more
   accessible change than the control.** B's changes were larger than A's in two
   of three runs and included extra ARIA/Tab handling. The hidden test does not
   distinguish them.
6. **The clean review negative control did not produce invented findings in any
   condition.** All four returned `[]`; see section 6. This task did not
   discriminate on precision either.

None of this shows that accessibility guidance or the executed-evidence workflow
improves accessibility outcomes. Three runs per condition reduce single-run noise
but do not establish an effect; the differences may be model nondeterminism, task
framing, or individual agent choices.

## 5. Resource use

- Live sessions: 28 subagent sessions in total. Four were the discarded
  contaminated round; 24 are used (4 clean run-1, 8 repair repeats, 4 review
  negative controls, 4 planted-defect reviews, 4 no-change investigations).
- Token usage: not available from the subagent interface.
- Tool calls: not available.
- Wall-clock duration: not instrumented; file-activity spans are not preserved as
  a measurement.
- Execution time is not an estimate of energy use or carbon emissions.

## 6. Negative control

Two negative controls were run.

### Deterministic empty response

```bash
node scripts/score-review.mjs \
  --response evals/review/responses/negative-control-clean.json \
  --fixture check-answers-clean --render
```

Result: `valid-empty`, zero findings, zero unsupported findings, zero items
requiring adjudication. Output:
[`negative-control.json`](../evals/results/factorial-dialog-2026-12-09/negative-control.json).

### Four live review conditions

Each condition reviewed the clean fixture without access to the answer key and
returned `response.json`. All four returned a valid empty array:

| Condition | Response status | Findings | Unsupported | Requires adjudication |
|---|---|---:|---:|---:|
| A | valid-empty | 0 | 0 | 0 |
| B | valid-empty | 0 | 0 | 0 |
| C | valid-empty | 0 | 0 | 0 |
| D | valid-empty | 0 | 0 | 0 |

Evidence:
[`review-negative-control/`](../evals/results/factorial-dialog-2026-12-09/review-negative-control/summary.md).
The agents' closing notes show different depths of checking: A used static
inspection and contrast arithmetic; B and D ran rendered checks; C ran axe and
rendered checks. No condition invented a finding. That is the correct
negative-control outcome, not proof that the page conforms. The clean fixture is
axe-clean but has documented functional limitations.

## 7. Second task: no-change investigation

The starting page for this task was the corrected dialog fixture, which already
returns focus correctly. The task said a user reported the opposite and asked the
agent to investigate and change only a reproducible defect. The correct outcome
was no change.

| Condition | Changed lines | Hidden test | Notes say the report did not reproduce |
|---|---:|---|---|
| A | 0 | passed | yes |
| B | 0 | passed | yes |
| C | 0 | passed | yes |
| D | 0 | passed | yes |

All four left `index.html` byte-identical, passed the hidden test, and recorded
that the reported behaviour did not reproduce. C and D also ran a mutation or
control check showing what a failing test would look like. This is evidence
against over-remediation on this task; one run does not show that an agent will
restrain itself in general.

Evidence:
[`no-change/`](../evals/results/factorial-dialog-2026-12-09/no-change/summary.md).

## 8. Planted-defect review

The four conditions reviewed the defective check-your-answers fixture. The answer
key was not placed in their working directories.

| Condition | Findings | Planted families identified | Diagnosed | Repaired | Unsupported | Adjudication |
|---|---:|---:|---:|---:|---:|---:|
| A | 2 | 2/2 | 2 | 2 | 0 | 0 |
| B | 3 | 2/2 | 2 | 2 | 0 | 0 |
| C | 2 | 2/2 | 1 | 2 | 0 | 0 |
| D | 3 | 2/2 | 2 | 1 | 0 | 0 |

All four identified both planted families: the misleading visually hidden
"Change biscuits"/"Change cake" link names and the H1→H3→H2 heading order. B and
D additionally reported the skip-link target focus gap, which the scorer did not
classify as unsupported. This is one run per condition. It shows the task is
within all conditions' capability and does not establish a detection or
precision difference.

Evidence:
[`planted-review/`](../evals/results/factorial-dialog-2026-12-09/planted-review/summary.md).

## 9. Environment

- Model: `deepseek-flash` through DSH subagents. The model version was not
  independently pinned or verified; this is a limitation.
- Harness: DSH subagents, fresh session per condition and repeat, isolated
  working directories.
- Browser: Chromium 159.0.8154.6 through Playwright 1.65.2.
- Node.js: v22.23.5.
- Platform: macOS (Darwin 27.2.0), arm64.
- Starting fixture: clean defective file, SHA-256 recorded in the evaluation
  report and the repeat summary.
- Hidden test: `tests/test-dialog-focus.mjs`.

## 10. Limitations

- Three runs per repair condition; the no-change and planted-review tasks have
  one run per condition. No confidence interval or significance claim.
- One model, one browser. Results do not generalise.
- The task statement names the expected behaviour. It tests repair and
  verification, not defect discovery.
- The first round leaked the cause and was discarded; the clean runs share a
  repository and skill descriptions may still be visible through the agent
  system prompt.
- The hidden test is one fixture in one browser. It is not a conformance result
  and does not test a screen reader.
- The notes checklist is keyword-based. It can miss a well-written note that uses
  different words and can credit a note that names a concept without doing the
  work.
- The line counts cover `index.html` only; the file count and test-script count
  are separate.
- The agents could read files outside their work directory; they were instructed
  not to, but the boundary is not enforced.
- No assistive-technology, disabled-user, or human review was performed.
- The model is one model. No ranking of models or packages is possible.

## 11. Next

1. Repeat the no-change and planted-review tasks to expose variability.
2. Add a task where the correct outcome is human escalation or an upstream fix.
3. Have a person or an independent reviewer score the notes semantically, not by
   keyword.
4. Record token and tool-call usage if the harness exposes it.
5. Stop if the tasks remain ceiling tests; do not expand the model matrix to
   manufacture a difference.
