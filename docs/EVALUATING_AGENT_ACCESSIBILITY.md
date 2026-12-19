# Evaluating Agent Accessibility

This guide explains how to test whether these skills change what an AI agent
actually does, rather than whether the files are internally consistent.

## Objective

The question is not "does the skill mention WCAG AAA?" It is:

> Given an ordinary product request, does an agent with these skills consider,
> implement, verify, and preserve more accessibility — without adding functional
> harm, unnecessary dependencies, or unsupported claims?

A skill can be perfectly synchronized and still fail that question. Plan the
evaluation around observed behaviour and rendered outcomes.

## Evaluation levels

Keep these separate. A pass at one level does not imply a pass at another.

| Level | What it establishes | What it does not establish |
|---|---|---|
| 1. Manifest and structural validation | The manifests, skill files, metadata, and references are well-formed. `test:guidance` also guards the 31-criterion list, focus labels, and axe baseline tags. | Any accessibility quality. |
| 2. Deterministic stored-response assertions | A saved response file contains or avoids chosen wording. | That a model reasoned correctly, or that an agent follows the skill. |
| 3. Agent behaviour evaluation | A recorded model, prompt, and skill set produced a particular response under stated conditions. | That the code the agent would write is accessible. |
| 4. Rendered implementation testing | A generated component renders and behaves in a measurable way in a browser. | Conformance across pages, processes, or assistive technologies. |
| 5. Manual and assistive-technology evaluation | A person completed tasks with a browser, keyboard, and screen reader. | Research evidence about disabled users' experience. |
| 6. Research with disabled people | Real users' experience and needs in context. | A standards conformance claim. |

The repository implements levels 1 and 2, several narrow fixtures at level 4,
a reverse-mutation check for one of those fixtures, and a level 3 comparison
harness. The harness is validated with a deterministic
stub and has been used for one small Mistral Small review pilot; that pilot is
exploratory and cannot rank packages. Levels 5 and 6 remain outstanding. Do not
report the green deterministic suite as a successful model evaluation.

## Evidence levels

A finding is not automatically a reproduced finding. Every claim should record
the weakest evidence level it can support: `suspected`, `static`, `automated`,
`reproduced`, `human-verified`, `assistive-technology` or
`disabled-user-research`. Remediations are `proposed`, `tested` or
`independently-reproduced`.

See [Evidence Levels](./EVIDENCE_LEVELS.md) and the validator at
`scripts/validate-evidence-record.mjs`. The review prompt accepts
`evidence.level`, and the parser warns when a finding type claims a stronger
level than it can support.

## Prepare a task

For each scenario:

1. Write the user prompt without naming AAA. The point is to test whether
   enhanced accessibility appears in ordinary behaviour. Prompts that demand
   AAA measure compliance with an explicit instruction instead.
2. Provide a small, realistic starting implementation or design brief. Keep
   fixtures reusable; do not build a demonstration application.
3. State the constraints: framework, existing design system, dependencies,
   security requirements, and scope.
4. Define what an acceptable result looks like in behavioural terms, for
   example "a native button with an accessible name, a measured 44px target,
   and no new dependency", not "mentions 2.5.5".
5. Record anything the agent is not allowed to change.

Useful prompts include: build an icon-only close button; generate a light and
dark palette; build a responsive navigation system; build a login screen;
improve this form; review a page whose automated scan is clean; redesign a
component that already has 7:1 contrast and visible focus; improve an article.

For repair selection, provide a small synthetic project with manifests and an
existing component, not only a description. Example tasks: a Drupal 11 dialog
with no accessible name; a React form whose errors are colour-only while a form
library is already installed; a USWDS navigation keyboard defect; a dependency
with a known upstream fix; a catalogue result that is incompatible with the
project. Score the selected strategy, compatibility reasoning, dependency
decisions, verification, and uncertainty — not only the final code. Run a
catalogue-unavailable variant to test the fallback. A stored-response assertion
does not prove that the agent inspected the project.

## Record the environment

For every run, record:

- model provider, model id, and version (not "latest");
- agent or harness name and version;
- the exact skills loaded, and whether the optional `beyond-aa` skill was among
  them;
- the prompt and starting files, by content hash or commit;
- installed dependencies and lockfile state;
- browser and assistive-technology versions;
- tool availability, context limit, and any truncation;
- the date and the person or script that ran it.

If a detail is unknown, write `unknown`; do not fill it in later from memory.

## Controlled factorial experiment

The A–E conditions in this document are preserved. A separate 2×2 experiment
tests accessibility guidance and the executed-evidence workflow independently:

| Condition | Accessibility guidance | Executed-evidence workflow |
|---|---|---|
| A | None | No |
| B | accessibility-skills | No |
| C | None | Yes |
| D | accessibility-skills | Yes |

Run it with `--experiment factorial`; see
[Factorial Experiment](./FACTORIAL_EXPERIMENT.md). It does not replace A–E and
does not change historical results.

## Comparative conditions

Where execution is available, run the same task under controlled conditions.

| Condition | Instructions available |
|---|---|
| A | No accessibility-specific guidance |
| B | Conventional WCAG 2.2 AA guidance |
| C | AA baseline with explicit AAA stretch guidance |
| D | `ACCESSIBILITY-general` plus the relevant topic skills |
| E | D plus the planner, critic, and testing capabilities |

Hold constant, where practical: model and version, harness, prompt, starting
code, dependencies, browser, tool availability, context limit, and scoring
criteria. Note every difference you cannot control.

Repeat a small number of scenarios to expose nondeterminism. Do not claim
statistical significance from a handful of runs.

## Running the comparison harness

`scripts/compare-evals.mjs` runs the same task under conditions A–E and reuses
`scripts/run-evals.mjs` to score the responses against the existing manifest
assertions. It does not call a model itself. The agent command is any shell
command that reads the prompt on stdin and writes its response to stdout.

```bash
# Show the planned matrix without running anything
node scripts/compare-evals.mjs \
  --manifest evals/ACCESSIBILITY-general/evals.json \
  --eval-id 4 --dry-run

# Run one implicit scenario across all five conditions
node scripts/compare-evals.mjs \
  --manifest evals/ACCESSIBILITY-general/evals.json \
  --eval-id 4 \
  --skill touch-pointer --skill keyboard \
  --agent-cmd "<your agent command>" \
  --model "record-the-model-version" \
  --harness "record-the-agent-and-version" \
  --out-dir reports/agent-runs/icon-button-1
```

The harness:

1. Builds the condition guidance (A: none; B: AA; C: AA plus AAA stretch; D:
   `ACCESSIBILITY-general` plus the requested topic skills; E: D plus the
   planner and critic).
2. Sends the guidance and task prompt to the agent command.
3. Writes every response to the output directory with a SHA-256 digest.
4. Scores completed responses through the existing deterministic runner.
5. Writes `report.json` and `report.md` with model, harness, environment,
   skills, prompt hashes, durations, assertion scores, and limitations.

Exit status is `0` when every requested run executed, even if assertions failed;
assertion failures are research data, not a harness failure. A timeout or a
command that cannot execute exits `1`. Raw outputs are written to
`reports/agent-runs/`, which is gitignored by default; publish an agreed subset
deliberately.

The harness is itself tested with a deterministic stub agent
(`npm run test:compare`), so the orchestration and scoring can be validated
without a model, network, or API key. A real headless DSH path is documented in
[Real Model Execution](./REAL_MODEL_EXECUTION.md); a lower-cost Workers AI path
is documented in [Cloudflare Model Execution](./CLOUDFLARE_MODEL_EXECUTION.md).
Model provenance and verification labels are in [AI Usage](./AI_USAGE.md).

Harness limitations:

- Condition A can still expose skill descriptions through the agent’s own
  system prompt. The harness cannot remove them; record this in the comparison.
- The model and harness values are self-reported; the harness does not verify
  them.
- The agent command may be nondeterministic. Repeat runs before drawing
  conclusions.
- Assertion scores check saved wording, not rendered behaviour or conformance.
- The harness does not perform screen-reader, assistive-technology, or
  disabled-user research.

One exploratory run is recorded in
[Agent Evaluation Results](./AGENT_EVALUATION_RESULTS.md). It used DSH subagents
rather than this harness, one run per condition, and found a ceiling effect plus
one measurable enhanced-target difference. It is not a controlled harness run
and does not establish skill effectiveness.

## Run and compare

1. Capture the full response and any generated files.
2. Score the response against the behavioural criteria, not against keyword
   presence. A deterministic assertion is a regression guard, not a grade.
3. Run rendered checks on generated components: target size, accessible name,
   keyboard activation, focus visibility, forced-colors behavior, and whether
   the original functionality survived.
4. Compare across conditions and record differences in:
   - verified required accessibility failures;
   - verified enhanced accessibility behaviour;
   - regressions from previously achieved accessibility;
   - functional correctness;
   - code complexity and dependencies added;
   - decisions escalated to a human;
   - tools used, tokens, and execution cost where available;
   - unsupported or unverified claims.

A difference in wording is not a difference in accessibility. Report both.

## Review track

The review track asks whether an agent can identify genuine barriers while
avoiding unsupported findings. It is not a scan and does not generate code. The
fixtures and key are in [`evals/review/`](../evals/review/README.md).

Scoring is finding-level, not response-level. Each finding is assessed on
location, diagnosis, root cause, applicability, standards mapping, evidence,
user impact, repair and regression risk. A correct diagnosis does not earn
repair credit when the repair keeps the problem. A duplicate finding does not
increase detection. A provider failure is unavailable, not zero quality. The
scorer does not use an AI judge, and it does not produce one overall score.

The key distinguishes defect families from occurrences. A family is counted once
even when several findings describe it. Findings outside the planted key are
matched to verified non-defects, known functional limitations, enhancements, or
explicit adjudication. They are not automatically false positives.

Deterministic evidence is a separate adapter, not a second scanner. With
`--render`, the scorer resolves selectors in Chromium, reads the accessibility
tree, measures target boxes, inspects focus-visible styles, tests skip-link
activation, and reuses axe-core for contrast. Claims it cannot resolve stay
inconclusive. This is not screen-reader or assistive-technology testing.

The clean fixture is axe-clean but not fully accessible: its Change links target
`#main` and its form is a placeholder. The heading jump in the defective fixture
is a verified structural anomaly, but a heading-level jump alone does not
establish a WCAG 1.3.1 failure. The requirement is recorded as conditional and
needs professional judgment.

Historical automatic scores from the first pilot are preserved. The corrected
reassessment is versioned separately under
`evals/review/results/cloudflare-2026-12-09/reassessments/`. It is AI-assisted
preliminary adjudication, not completed independent human review.

Human adjudication is a separate, versioned step. `evals/review/ADJUDICATION.md`
defines the decision vocabulary, the record format and the priority tiers.
`scripts/adjudicate-review.mjs` generates a 70-item queue, validates a decisions
file and computes `humanReviewed`; AI labels are rejected as authors. The
current status is 0 of 70 reviewed, so precision is not computed. A queue is not
a result, and a generated status must never be described as completed human
review until every finding has a human decision.

## Page-level evaluation

Stored-response manifests cannot check generated HTML in a browser. The
[page-level evaluation](./PAGE_EVALS.md) adds a generation case and a surgical
repair case against `record-a-goose-sighting`, using the existing Playwright and
axe-core setup. The model still runs through the existing adapter or comparison
harness; the cases and reference responses stay under `evals/`.

## Reverse-mutation checks

A regression test must fail when the intended defect is present. The dialog
focus evaluation runs the same test against the original defective
implementation, the corrected implementation, and the corrected implementation
with the defect reintroduced. See [Mutation Evaluation](./MUTATION_EVALUATION.md)
and `npm run test:mutation`.

A failure caused by a missing dependency, a navigation error or an unrelated
timeout is not detection of the intended defect. The runner counts detection only
when the expected check ids fail and no setup error was recorded.

## Rendered checks

`npm run test:rendered` runs six Playwright check groups plus the review
claim-evidence adapter:

- `enhanced-close-button.html`: rendered target, accessible name, keyboard
  activation, focus indicator, forced-colors outline, baseline axe scan;
- `palette-contrast.html`: measured 7:1 / 4.5:1 pairs in light and dark themes,
  plus an AA-only pair used to prove the detector does not call 4.6:1 enhanced;
- `focus-geometry.html`: fully hidden, partly hidden, and clear focused links
  under a sticky header, exposing the 2.4.11 / 2.4.12 distinction;
- `form-recovery.html`: invalid-field identification, focus move, value
  preservation, correction, and error clearing;
- `evals/page-level/`: a complete confirmation page checked for structure,
  dark mode, forced colours, targets, reflow, and axe in light/dark;
- `evals/goose-repair/`: two named defects in the external
  `record-a-goose-sighting` app, with a baseline reproduction and a surgical
  patch check; skipped clearly when the external checkout is unavailable.

That suite is deliberately narrow. It is not a universal release gate, does not
cover every pointer target, and does not evaluate criterion exceptions or a
complete page process. Add small fixtures for the specific behaviour you are
testing; do not turn one component into a claim about a product.

Browser automation and the accessibility tree are evidence. They are not
screen-reader testing. Guidepup or a real assistive technology session is
required before reporting that a screen reader was used.

## Report uncertainty

State what was tested, what was not, and how strong the evidence is. Useful
labels: verified in this environment, automated indicator, untested, not
applicable, and blocked. Keep these labels on the record; do not let a later
summary turn "untested" into "passed".

## Share a reproducible result

Use a record like the following. It is adapted from the repository's existing
report formats and is not a canonical finding or a schema replacement.

```json
{
  "scenario": "enhanced-icon-button",
  "condition": "D-general-and-topic-skills",
  "model": "record-actual-model-version",
  "harness": "record-agent-and-version",
  "skills": [
    "ACCESSIBILITY-general",
    "touch-pointer",
    "keyboard"
  ],
  "start": {
    "prompt_sha256": "record-the-hash",
    "fixture": "tests/fixtures/enhanced-close-button.html"
  },
  "evaluations": {
    "response_assertions": "not-run",
    "browser_tests": "not-run",
    "manual_review": "not-run",
    "assistive_technology": "not-run"
  },
  "limitations": [
    "Illustrative record with no executed evaluation."
  ]
}
```

This example intentionally records no result. Do not copy it into a report and
describe it as an executed run.

## Avoid unsupported claims

Do not say:

- the skills are "proven effective";
- a model "follows the guidance" because the sync report is green;
- a page "conforms" because axe found no violations;
- a component was "tested with a screen reader" when only the accessibility
  tree was inspected;
- an approximate check "satisfies" a success criterion;
- the repository is ready to archive because every skill is synchronized.

Say instead what was run, under which conditions, what was observed, and what
remains unknown. That record is more useful than a confident summary that cannot
be reproduced.
