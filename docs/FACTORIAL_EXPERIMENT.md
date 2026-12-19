# Factorial experiment: accessibility guidance × executed-evidence workflow

**Status:** harness implemented and deterministically validated. No live model run
in this phase. This document is the design and analysis plan; it is not a result.

## 1. Question

Can the effects of accessibility-specific guidance and an evidence-oriented
development method be separated?

The existing A–E comparison changes several things at once: WCAG text, AAA
stretch guidance, skills, and planner/critic agents. It cannot say whether a
difference came from accessibility knowledge, from a testing discipline, or from
their combination.

This experiment adds a separate 2×2 design. It does not replace A–E and does not
change historical results.

## 2. Design

| Condition | Accessibility guidance | Executed-evidence workflow |
|---|---|---|
| A | None | No |
| B | `accessibility-skills` (general plus selected topic skills) | No |
| C | None | Yes |
| D | `accessibility-skills` | Yes |

The experimental variable is the **guidance supplied in the prompt**, not tool
availability. Every condition has the same tools, timeout, working directory
isolation, browser, dependencies and evaluation.

The executed-evidence guidance is
[`prompts/EXECUTED_EVIDENCE_WORKFLOW.md`](../prompts/EXECUTED_EVIDENCE_WORKFLOW.md).
It is experiment guidance, not a skill. It asks the agent to pin the starting
state, reproduce before changing, select invariants, test the test, classify
claims by evidence, and report limitations.

## 3. Running it

```bash
# Plan the matrix without executing
node scripts/compare-evals.mjs \
  --manifest evals/ACCESSIBILITY-general/evals.json \
  --eval-id 4 \
  --experiment factorial \
  --repeat 2 \
  --dry-run

# Execute with any agent command that reads the prompt on stdin
node scripts/compare-evals.mjs \
  --manifest evals/ACCESSIBILITY-general/evals.json \
  --eval-id 4 \
  --experiment factorial \
  --repeat 2 \
  --skill keyboard \
  --agent-cmd "<agent command>" \
  --model "<actual model version>" \
  --harness "<agent and version>" \
  --out-dir reports/agent-runs/factorial-pilot-1
```

The harness records the prompt hash for every condition, the skill hashes, the
evidence-workflow hash, durations, output bytes, the model and harness strings it
was given, and the stored-response assertion result. It records token usage and
tool calls as `null`, because the generic agent command contract does not report
them.

## 4. Controls

Within one comparison, keep these the same:

- model and version (or record that it cannot be pinned);
- starting implementation and revision;
- task prompt;
- agent harness and version;
- available tools and permissions;
- dependency and lockfile state;
- browser and platform;
- evaluation criteria and assertions;
- timeout and resource limits;
- number of repetitions.

Use a fresh session and an isolated working directory for each run. Do not let
one condition see another condition's response or working files. Record any
leakage that the harness cannot prevent, including skill descriptions exposed by
the agent's own system prompt.

## 5. Tasks

Start with one small, existing fixture that has:

- a known defect that can be reproduced;
- a browser test that fails on the defect and passes on a correct repair;
- applicable invariants;
- a reverse mutation that reintroduces the defect.

The dialog focus fixture is the first candidate. A second task should be a
negative control: a page that should **not** produce an accessibility finding.
The existing clean review fixture can serve this purpose when the task is a
review rather than a repair.

Do not expand to a model matrix until the first task shows that the method
produces usable evidence.

## 6. Measurements

Report these separately. Do not combine them into one opaque score.

| Dimension | Measurement |
|---|---|
| Detection | Known defects correctly identified, with denominator |
| Precision | Reported findings supported by evidence, with denominator |
| Remediation | Known defects corrected, with denominator |
| Regression | New accessibility or functional defects |
| Test sensitivity | Known mutations detected by the agent's tests |
| Enhanced accessibility | Applicable improvements beyond AA, with the criterion named |
| Evidence quality | Reproducibility, environment detail, traceability, limitations |
| Efficiency | Durations, output bytes, tokens and tool calls where available |
| Maintainability | Added dependencies, unnecessary code, design-system divergence |
| Human effort | Review and intervention required |
| Uncertainty | Unsupported, inconclusive or not-run claims |

A wording difference is not an accessibility difference. A stored-response
assertion is a regression guard, not a grade.

## 7. Analysis plan

- Report per-run results and the distribution across repeats. Do not report only
  a mean.
- Report absolute counts and denominators. Do not report a percentage without
  them.
- State the number of runs and the environment.
- Treat a difference as a candidate explanation, not an established effect.
- Preserve contradictory results and runs that failed to execute.
- If a model version cannot be pinned, record that limitation and do not compare
  across versions.
- Do not rank models or skill packages from one exploratory run.

## 8. Stop rule

Stop the experiment when:

- the planned repetitions are complete; or
- the evidence shows the task is a ceiling test and cannot discriminate; or
- the documented resource budget is reached; or
- remaining differences need human or assistive-technology evaluation.

Report the stop reason. Do not add conditions merely to find a difference.

## 9. Current evidence status

| Item | Status |
|---|---|
| Factorial harness and condition guidance | Implemented |
| Deterministic prompt-content tests | Passing |
| Dry-run matrix | Verified |
| Stub-agent runs | Verified |
| Live factorial pilot | **Run** on one dialog fixture: three clean repair runs per condition and one review negative control per condition. Contaminated first round discarded. See [Pilot Results](./FACTORIAL_PILOT_RESULTS.md). |
| Independent review of the live pilot | **Run as AI evidence review** of the first evidence set; it returned corrections that were applied. Not human review, and the repeat runs were not separately reviewed. |
| Negative-control review case | **Run**: all four conditions returned a valid empty findings array for the clean fixture. |
| Planted-defect review | **Run** once per condition: all four identified both planted families; no unsupported findings. Ceiling result. |
| No-change investigation | **Run** once per condition: all four left the already-correct page unchanged. |

The deterministic tests prove that the harness supplies the intended guidance
and records the intended fields. They do not provide evidence about model
behaviour. Do not describe them as a factorial result.

## 10. Threats to validity

- **Guidance leakage.** The harness cannot remove skill names or descriptions
  from an agent's system prompt. Condition A may see them.
- **Prompt sensitivity.** A different wording of the evidence workflow may
  produce a different effect. The prompt hash is recorded so a change is visible.
- **Task ceiling.** A task within the base model's capability will show no
  difference. This happened in earlier pilots.
- **Single model.** Results apply to the recorded model and harness, not to all
  agents.
- **Assertion mismatch.** Stored-response assertions may not measure the
  behaviour the guidance is meant to change.
- **Execution environment.** Browser, dependency and platform differences can
  change a rendered result.
- **No human or AT evidence.** The harness does not perform manual,
  assistive-technology or disabled-user research.

## 11. Relationship to other work

- Existing A–E conditions and results remain in
  [`docs/EVALUATING_AGENT_ACCESSIBILITY.md`](./EVALUATING_AGENT_ACCESSIBILITY.md)
  and [`docs/AGENT_EVALUATION_RESULTS.md`](./AGENT_EVALUATION_RESULTS.md).
- Evidence levels are defined in
  [`docs/EVIDENCE_LEVELS.md`](./EVIDENCE_LEVELS.md).
- Invariants are defined in
  [`docs/ACCESSIBILITY_INVARIANTS.md`](./ACCESSIBILITY_INVARIANTS.md).
- The methodological comparison is in
  [`docs/EXTERNAL_METHOD_REVIEW.md`](./EXTERNAL_METHOD_REVIEW.md).
