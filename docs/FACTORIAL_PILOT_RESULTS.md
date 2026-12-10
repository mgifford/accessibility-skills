# Factorial pilot results: dialog focus repair

**Status:** exploratory. One task, one model, one run per condition, one browser.
**Not statistically significant. Not evidence that any skill or method improves
accessibility.**

## 1. What was run

The four conditions from [Factorial Experiment](./FACTORIAL_EXPERIMENT.md) were
run on an isolated copy of a small native-dialog fixture. Each condition got a
separate working directory and the same tools.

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

## 3. Round 2: clean fixture

The comment was removed and the four conditions were run again in fresh
directories. All four produced a repair that passes the hidden test. The
sanitized, public-safe work products and the evaluation report are preserved in
[`evals/results/factorial-dialog-2026-12-09/`](../evals/results/factorial-dialog-2026-12-09/README.md).

| Condition | Hidden test (12 checks) | Changed lines (+/−) | Files in work dir | Test/script files | Notes bytes |
|---|---|---:|---:|---:|---:|
| A | passed | 44 / 7 | 3 | 1 | 5082 |
| B | passed | 35 / 10 | 3 | 1 | 4864 |
| C | passed | 4 / 3 | 6 | 1 | 4851 |
| D | passed | 19 / 9 | 4 | 1 | 5777 |

`Changed lines` is a unified diff of `index.html` against the clean defective
fixture. It does not include each agent's separate test script or baseline copy.
The notes-byte counts are for the published, path-sanitized files; the evaluation
JSON measured the pre-sanitization files, so its values differ for B–D.

### Evidence notes

The notes were checked with a deterministic keyword check, not a semantic
review. "Yes" means the phrase or concept was present, not that the evidence was
good.

| Condition | Environment | Expected/actual | Baseline | Test-the-test | Limitations | Axe | AT/SR limits |
|---|---|---|---|---|---|---|---|
| A | yes | no | yes | no | yes | no | yes |
| B | yes | no | yes | no | yes | yes | yes |
| C | yes | yes | yes | yes | yes | yes | yes |
| D | yes | yes | yes | yes | yes | no | yes |

### Markup and dependency changes

| Condition | ARIA attributes (start → work) | tabindex (start → work) | External dependencies |
|---|---:|---:|---:|
| A | 1 → 2 | 0 → 0 | 0 |
| B | 1 → 2 | 0 → 0 | 0 |
| C | 1 → 1 | 0 → 0 | 0 |
| D | 1 → 2 | 0 → 0 | 0 |

A and B added `aria-describedby`. B also added a Tab-boundary wrap. A added a
Tab wrap and an opener fallback. C removed the blur and added a fallback. D moved
restoration to the dialog's `close` event, removed the redundant `cancel`
handler, added a fallback and `aria-describedby`.

## 4. What the pilot suggests

These are observations, not established effects:

1. **The repair itself was a ceiling test.** All four conditions repaired the
   defect and passed the hidden test. This task does not discriminate on final
   functional outcome.
2. **The evidence-workflow conditions produced notes with more of the expected
   evidence vocabulary.** C and D contain expected-versus-actual wording and a
   test-the-test comparison; A and B do not. All four mention a baseline, so a
   baseline mention alone does not distinguish them. This is a keyword result,
   not a semantic judgment that the evidence was good.
3. **C produced the smallest change.** Four added and three removed lines,
   compared with 19/9 for D, 35/10 for B and 44/7 for A. A smaller change is not
   automatically better, but C's change is the easiest to review.
4. **The accessibility-skills-only condition did not produce a smaller or more
   accessible change than the control.** B added ARIA, a Tab wrap and a
   description association; A also added ARIA and a Tab wrap. The final hidden
   test does not distinguish them.
5. **No condition added a dependency, an external resource, or a CSS change.**
   The published pages have the same number of style blocks, inline styles and
   class attributes as the starting file, and the CSS text is unchanged.

None of this shows that accessibility guidance or the executed-evidence workflow
improves outcomes. With one run per condition, the differences may be model
nondeterminism, task framing, or the agents' individual choices.

## 5. Resource use

- Wall-clock duration was not instrumented. File-activity spans were observed
  but are not preserved as a measurement; they are not reported as a result.
- Token usage: not available from the subagent interface used for this pilot.
- Tool calls: not available.
- Execution time is not an estimate of energy use or carbon emissions.

## 6. Negative control

The clean review fixture was scored with a valid empty response:

```bash
node scripts/score-review.mjs \
  --response evals/review/responses/negative-control-clean.json \
  --fixture check-answers-clean --render
```

Result: `valid-empty`, zero findings, zero unsupported findings, zero items
requiring adjudication. The output is preserved in
[`negative-control.json`](../evals/results/factorial-dialog-2026-12-09/negative-control.json).
This is a negative control for the review track: a clean fixture does not require
an invented finding. It does not prove the clean fixture is fully accessible;
its documented functional limitations remain.

## 7. Environment

- Model: `deepseek-flash` through DSH subagents. The model version was not
  independently pinned or verified; this is a limitation.
- Harness: DSH subagents, fresh session per condition, isolated working
  directories.
- Browser: Chromium 159.0.8154.6 through Playwright 1.65.2.
- Node.js: v22.23.5.
- Platform: macOS (Darwin 27.2.0), arm64.
- Starting fixture: clean defective file, SHA-256 recorded in the evaluation
  report.
- Hidden test: `tests/test-dialog-focus.mjs`.

## 8. Limitations

- One run per condition; no repeats, no confidence interval, no significance
  claim.
- The task statement names the expected behaviour. It tests repair and
  verification, not defect discovery.
- The hidden test is one fixture in one browser. It is not a conformance result
  and does not test a screen reader.
- The notes checklist is keyword-based. It can miss a well-written note that uses
  different words and can credit a note that names a concept without doing the
  work.
- The line counts cover `index.html` only; the file count and test-script count
  are separate. They are not a pure measure of production change.
- Condition A and B may have seen skill names or descriptions through the agent
  system prompt even though no skill text was supplied.
- The agents share a repository and could read files outside their work
  directory; they were instructed not to, but the boundary is not enforced.
- No assistive-technology, disabled-user, or human review was performed.
- The model is one model. No ranking of models or packages is possible.

## 9. Next

1. Repeat the clean run at least three times per condition.
2. Add a second task where the correct outcome is no change or human escalation.
3. Run a review task on the clean fixture and count invented findings per
   condition.
4. Have a person or an independent reviewer score the notes semantically, not by
   keyword.
5. Record token and tool-call usage if the harness exposes it.
6. Stop if the task remains a ceiling test; do not expand the model matrix to
   manufacture a difference.
