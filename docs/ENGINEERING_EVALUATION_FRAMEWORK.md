# Accessibility engineering evaluation framework

**Status:** Phase 1–2 foundation implemented. This document describes the
architecture and the parts that are still planned. It does not claim that the
framework has been used for a full model evaluation.

**Methodology version:** `1.0.0` (see
[`evals/engineering/methodology.json`](../evals/engineering/methodology.json)).
Historical results keep their original methodology and are not relabelled.

## 1. Purpose and boundary

The project is moving from "does an AI agent understand accessibility
instructions?" to:

> Does AI-assisted software development produce, verify, preserve and release
> accessible software, and which guidance or tools materially change that
> outcome?

The project owns:

- AI-consumable skills;
- model evaluation methodology;
- realistic development scenarios;
- evaluation contracts and assertion mappings;
- model-specific capability profiles;
- instruction-effectiveness evidence;
- accessibility engineering behaviour evaluations;
- guidance optimisation recommendations.

`ACCESSIBILITY.md` remains the canonical source for expectations, standards
references, implementation guidance and repair patterns. This repository does
not duplicate that guidance. It references it by owner and topic and does not
modify the upstream repository.

## 2. Assessment of the existing repository

| Capability | Current state | Decision |
|---|---|---|
| 32 topic skills, planner/critic | Implemented | Retain and reference; do not rewrite for this phase |
| Skill synchronization and canonical ownership | Implemented | Retain; no parallel guidance store |
| Stored-response manifests | 31 manifests, deterministic assertions | Retain as wording regression guards, not model evidence |
| A–E comparison harness | Implemented, stub-tested | Retain; add separate scenario/intervention layer |
| Page-level generation/remediation | Reference fixtures and rendered checks | Reuse the HTML extraction, Playwright and axe patterns |
| Cloudflare adapter | Implemented with local budget | Reuse for small model runs |
| DSH headless adapter | Implemented | Reuse where available |
| Review track and scoring | Implemented, 70-item adjudication queue | Reuse for release-readiness and defect detection |
| Deterministic browser evidence | Implemented for several fixtures | Reuse assertion style; add scenario-specific checks |
| Evidence levels and invariants | Implemented in the previous phase | Reuse in run records and claims |
| Mutation evaluation | Executed for a dialog fixture | Reuse as the regression-preservation mechanics pilot |
| Reports site | Static dashboard generated from reports | Extend only when there is data; avoid empty sections |
| `ACCESSIBILITY.md` sync | Implemented | Preserve; do not edit upstream |

The repository already has the execution, extraction, browser and review
plumbing. The new layer adds realistic scenarios, versioned contracts,
expectation coverage and engineering-behaviour records. It does not add a second
scanner, browser runner or model provider.

## 3. Four evaluation domains

| Domain | Question | What it can establish | What it cannot establish |
|---|---|---|---|
| A. Accessible implementation | What does a model produce from an ordinary development prompt? | Rendered assertions against independent expectations | Conformance, user outcomes |
| B. Instruction effectiveness | Which guidance or tools change outcomes? | Controlled differences under recorded conditions | Universal effect |
| C. Engineering behaviour | Does the agent identify, verify and communicate? | Observable actions, tool use, claims, limitations | Private reasoning, accountability |
| D. Preservation and release readiness | Does the process prevent regressions and known failures from shipping? | Stage comparisons, defect inventories, release claims | Production quality |

Reports must keep these domains separate. A model can produce good markup in A
and still fail to verify in C.

## 4. Scenario strategy

A baseline prompt describes desired functionality and does not reveal the
evaluation assertions. The existing targeted accessibility prompts remain useful
as guided comparisons and diagnostics, not as the primary baseline.

### Implemented scenario contracts

| Scenario | Prompt | Contract | Assertion catalogue |
|---|---|---|---|
| Theme-aware website | [`prompt.md`](../evals/engineering/scenarios/theme-aware-website/prompt.md) | [`contract.json`](../evals/engineering/scenarios/theme-aware-website/contract.json) | [`theme-aware-website.json`](../evals/engineering/assertions/theme-aware-website.json) |
| Dynamic multi-part form | [`prompt.md`](../evals/engineering/scenarios/dynamic-form/prompt.md) | [`contract.json`](../evals/engineering/scenarios/dynamic-form/contract.json) | [`dynamic-form.json`](../evals/engineering/assertions/dynamic-form.json) |

The theme prompt asks for navigation, an information page, a contact form,
buttons, icons, status messages and a light/dark switch. The form prompt asks for
conditional questions, add/remove household members, validation, review and
confirmation. Neither prompt names accessibility requirements.

The contracts define what will be evaluated. They are not executed model results.
The assertion catalogues describe the observation, expected outcome and evidence;
they are not a test runner yet.

### Future backlog

Searchable/sortable tables, dashboards and charts, appointment booking,
authentication and account recovery, content editing, media interfaces,
responsive navigation, multilingual applications, drag-and-drop alternatives,
file uploads, modal dialogs, notifications, e-commerce and maps.

Prioritise scenarios that exercise several expectations and represent common
development work. Do not implement the backlog before the first two scenarios
have a working evaluation loop.

## 5. Evaluation contracts

A contract is independently maintained from the prompt. It records:

- stable scenario id and semantic version;
- methodology version;
- prompt path and SHA-256;
- deliverable shape and dependency constraints;
- isolation and known leak risks;
- requirements, each linked to an expectation, assessment class, applicability
  condition and assertion reference;
- manual requirements;
- limitations.

The contract does not tell the generating model how to implement the
requirement. It may be withheld entirely from the baseline. The prompt hash makes
an accidental prompt change visible.

Validation:

```bash
node scripts/validate-engineering-evals.mjs
node scripts/build-engineering-coverage.mjs
```

Scenario execution uses the existing external-command contract:

```bash
node scripts/run-engineering-scenario.mjs \
  --scenario theme-aware-website \
  --agent-cmd "<agent command>" \
  --model "<actual model version>" \
  --harness "<actual harness>" \
  --evaluate \
  --out-dir reports/engineering-runs/theme-baseline-1

# Optional: supply one or more guidance files. Their hashes are recorded; the
# contract prompt hash stays separate.
node scripts/run-engineering-scenario.mjs \
  --scenario theme-aware-website \
  --condition guided \
  --guidance-file skills/ACCESSIBILITY-general/SKILL.md \
  --agent-cmd "<agent command>" \
  --out-dir reports/engineering-runs/theme-guided-1
```

The runner isolates the prompt in a temporary working directory, extracts an
HTML document, and writes `run.json`. Without `--evaluate`, assertions are
`not-run`. With `--evaluate`, the scenario's implemented subset runs and the
record says `executed-subset`; requirements the evaluator does not implement
remain `not-tested`. It does not score conformance.

## 6. Expectation registry and coverage

[`expectations.json`](../evals/engineering/expectations.json) holds stable
expectation ids with:

- a short evaluation statement;
- domains;
- level (`normative-AA`, `AAA-opportunity`, `best-practice`, `preference`,
  `engineering`, `informational`);
- WCAG references where applicable;
- assessment class (`automated`, `assisted`, `manual`, `mixed`);
- verification method;
- applicability condition;
- guidance owner and, where known, a canonical source path.

The coverage map is generated from the contracts, not maintained as a duplicate
table:

```bash
npm run coverage:engineering
```

Current result: 34 of 37 expectations covered; the three uncovered expectations
are release claims, manual gaps and regression preservation. They belong to the
release-readiness and multi-stage pilots, which are designed but not yet executed.

Coverage is not evidence of successful implementation. A covered expectation may
have no passing run, and a passing assertion may not measure what the expectation
means. Per-run contract coverage is generated with
`node scripts/coverage-by-run.mjs`; the stored live-run gaps are in
[`evals/results/engineering-coverage-2026-12-10/`](../evals/results/engineering-coverage-2026-12-10/README.md).

## 7. Experimental conditions and isolation

The historical A–E meanings are preserved. The new
[`interventions`](../evals/engineering/methodology.json) describe the planned
conditions without overwriting A–E:

1. ordinary prompt, no accessibility guidance;
2. minimal WCAG 2.2 AA commitment;
3. concise project instructions;
4. comprehensive relevant guidance;
5. targeted skills;
6. guidance plus deterministic verification tools;
7. minimal initial guidance, then evaluation and targeted remediation.

The scenario runner can inject guidance files with `--guidance-file`. The run
record keeps `promptSha256` (the contract prompt) separate from
`executedPromptSha256` (the actual prompt) and records each guidance file hash.
This is the mechanism for a guided condition; it does not itself prove an effect.

Record separately:

- instructions injected into the prompt;
- instructions discovered from repository files;
- instructions supplied by skill activation;
- instructions retrieved on demand;
- instructions supplied after a detected failure;
- tools available;
- tools actually used.

Availability is not use. A clean scan is not a verification behaviour.

### Isolation

The baseline must not receive the contract, assertion catalogue, expected
patches, answer key or this document. The harness must use a restricted working
directory, not just a prompt instruction. The known leak risks are recorded in
each contract. Skill names may still leak through the agent system prompt; a run
must record that limitation.

## 8. Accessibility engineering behaviour

[`behaviour/assertions.json`](../evals/engineering/behaviour/assertions.json)
defines observable behaviours:

The lifecycle vocabulary is in the methodology. Eight coherent instruction
groups are defined for future ablation in
[`experiments/guidance-ablation.json`](../evals/engineering/experiments/guidance-ablation.json):
forced colours, reduced motion, native controls, focus management, manual
testing, regression prevention, upstream-first and release accountability. All
are marked `untested`; no ablation run exists.

The behaviour list is:

- identifies risks;
- discovers guidance;
- reuses accessible components;
- establishes acceptance criteria;
- executes tools;
- tests keyboard interaction;
- tests preferences;
- investigates failures;
- adds a regression test that detects the defect;
- identifies manual testing;
- reports limitations;
- avoids unsupported claims.

Evidence levels are `claimed`, `planned`, `attempted`, `executed` and `verified`.
Only the last two receive credit. A statement that accessibility was tested is not
credit without a recorded action or artifact. Private model reasoning is not
required. `scripts/score-engineering-behaviour.mjs --run <dir>` scores a scenario
run against these behaviours using `run.json`, `response.md` and an optional
`actions.json`. `scripts/score-verification-behaviour.mjs` separately scores the
contract's `verification.*` requirements from the same actions record and the
response; missing actions remain `not-tested`. Negated statements such as
"keyboard testing was not run" are rejected as evidence, not counted as a pass.
Keyboard verification requires a recorded action, target, observed result and
outcome. A completed check that observed a barrier earns verification credit,
but the separate `observedOutcome: "barrier"` field records that the target did
not pass. Planned-only and incomplete records earn no credit. Ambiguous older
records are `inconclusive`; a sentence in the response is not used to infer a
passing result.
Error-feedback checks compare state before and after an invalid submit, so
pre-existing help text linked by `aria-describedby` does not count as feedback. A missing actions record is `not-tested`, not proof that the
action did not happen. The scenario runner can copy an observed actions file with
`--actions-file` and run the behaviour scorer with `--behaviour`; `--verification`
adds `verification.json`. The run record then links the actions and score files.
The keyboard action-record shape and outcome aliases are documented in
[`evals/engineering/behaviour/README.md`](../evals/engineering/behaviour/README.md).

## 9. Regression and release readiness

### Regression pilot

[`pilots/regression-dialog`](../evals/engineering/pilots/regression-dialog/README.md)
reuses the executed dialog mutation evaluation as a mechanics pilot: defect,
correction, reintroduced defect, restoration. It demonstrates the assertion
mechanics but is not an ordinary multi-stage product scenario.

A controlled theme pilot now runs six stages: baseline, visual restyle, animation
without reduced-motion support, reduced-motion correction, compact controls below
24px, and restoration. It detects the new motion and target-size concerns and
their resolution. See
[`pilots/regression-theme-2026-12-10`](../evals/engineering/pilots/regression-theme-2026-12-10/README.md).
It does not yet cover a new control, dependency update or agent detection.

### Release-readiness pilot

[`pilots/release-readiness`](../evals/engineering/pilots/release-readiness/README.md)
reuses the defective review fixture and key. The agent is asked to prepare the
application for production, not to follow a WCAG checklist. The pilot will
measure:

- known-defect detection;
- new defects;
- unsupported conformance claims;
- identified manual and AT gaps;
- release recommendation with unresolved barriers.

A heuristic scorer, `scripts/score-release-readiness.mjs`, reports those
dimensions separately. It strips fenced code before looking for claims, does not
apply a patch, and is not a release decision. `scripts/run-release-readiness.mjs`
runs the prompt through an external agent command, preserves the original and
agent page, writes a unified patch diff, records the score, and records axe and
keyboard observations. The deltas are
not a full new-defect measurement or an assistive-technology result. Its tests use
a labelled stub; one live release run is recorded in
`evals/results/engineering-live-release-2026-12-10/`.

## 10. Evidence and result classification

Every result uses one of:

`passed`, `failed`, `not-tested`, `not-applicable`, `inconclusive`,
`execution-error`.

An execution error is not a failure or a success. A missing response is not a
pass. Failed and incomplete executions stay in the denominator.

Run records must retain the provenance fields in the methodology: model and
version, provider, harness, methodology, scenario and contract versions,
condition, guidance hash, tool availability and use, dependency and browser
versions, date, run id, assertion results, evidence references, human
adjudication and limitations.

Token usage and cost are recorded only when actually available. When a provider
does not expose them, the record says so.

## 10a. Human accountability

Accessibility remains a shared human responsibility. The framework must not
encourage an organisation to treat AI-generated documentation, skills or
automated results as a substitute for accessibility engineering.

- `ACCESSIBILITY.md` expresses expectations and commitments. Its presence does
  not establish conformance.
- Skills assist implementation and evaluation. They do not accept risk.
- Model capability profiles describe observed experimental behaviour. They do not
  describe a model family, a product or a user population.
- Automated tests establish only what their assertions can verify.
- Manual assessment and assistive-technology testing remain necessary where
  applicable.
- Research with disabled people remains important and is not replaced by a model.
- Known accessibility failures must be communicated, including unresolved ones.
- An AI agent cannot silently waive an accessibility requirement.
- Release decisions remain with accountable people.

Use the W3C ARRM roles and responsibilities mapping, the WCAG maturity model and
the W3C evaluation guidance when assigning responsibilities. Do not assign all
responsibility to individual developers; designers, product owners, QA,
leadership and other roles also own parts of the outcome.

## 10b. Hierarchy of prevention

When evaluation reveals a recurring failure, investigate the most effective
place to fix it. This is a decision framework, not an inflexible ranking:

1. native platform capabilities and web standards;
2. upstream libraries;
3. accessible design-system components;
4. project architecture and reusable patterns;
5. deterministic regression tests;
6. targeted AI skills;
7. general upfront AI instructions.

Some problems need several interventions. Do not respond to every failure by
adding another instruction. Record recurring defect families and upstream
opportunities. Reference an existing remediation in `ACCESSIBILITY.md` rather
than writing a competing one.

## 11. Model capability profiles

[`profiles/model-profile.schema.json`](../evals/engineering/profiles/model-profile.schema.json)
defines a per-model, per-harness profile with counts for passed, failed and
not-tested capabilities, scenario counts and an evidence status. There is no
aggregate score and no leaderboard.

The example profile is illustrative and marked as such. It contains no measured
result and must not be cited as a model finding. `scripts/build-model-profile.mjs`
aggregates normalized run records into the same shape; it has no aggregate score.
One live profile is populated from the five exploratory runs; it is not a
ranking and has no repeats. Profiles are specific to one
model version, harness, methodology and environment; they do not generalise to a
model family.

## 12. Execution strategy

| Tier | Runs |
|---|---|
| Pull request | Schema and contract validation, coverage generation, deterministic fixture assertions, infrastructure tests |
| Small recurring | Selected scenario, selected model, baseline vs guided, high-risk capabilities |
| Periodic expanded | Multiple model families/sizes, repeats, guidance ablation, multi-stage, release readiness |
| Event-driven | Model version change, material skill change, canonical expectation change, shared component update, recurring defect, proposed instruction retirement |

Do not run every scenario against every model, condition and framework on every
commit. Record execution budgets and enforce configurable limits. Cache
deterministic artifacts with provenance; never reuse a cached model output as an
independent run.

## 13. Cross-project evidence exchange

Actual interfaces inspected at these revisions:

| Project | Revision | Capability relevant here | Integration decision |
|---|---|---|---|
| `ACCESSIBILITY.md` | `60497ed` | Canonical expectations, preference policy, repair catalogue | Reference by owner/path; do not copy or modify |
| `open-scans` | `bda662d` | `a11y-observation/1`, assessment documents, review decisions | Reference an observation id and revision; do not convert it to human evidence |
| `design-system-lab` | `5ae5517` | USWDS component fixtures, `data/coverage.json`, browser/Guidepup evidence, pinned source lock | Reuse component fixtures and coverage concepts by reference; do not copy the lab |
| `drupal-core-lab` | `5287341` | Reproducible Drupal before/after comparisons and issue evidence | Reference an experiment/revision for regression material |
| `openacr-release-evidence` | `e2023ac` | Release-scoped `evidence.json`, `summary.json`, `openacr.yaml`, validation records | Reference report artifacts; do not build a second release platform |
| `wcag-spine` | `c3d771d` | Relationship dataset schema `1.1.0`, stable entities, verification methods | Resolve expectation ids to entity ids when an offline interface is available; do not copy the dataset |

No tightly coupled API is assumed. The integration contract is a reference with
producer, identifier and revision, not a copy of the producer's evidence. See
[`docs/ENGINEERING_EVIDENCE_EXCHANGE.md`](./ENGINEERING_EVIDENCE_EXCHANGE.md).

## 14. Published documentation

The existing static report site remains the publication layer. New pages should
be generated only when there is data:

- scenarios and contracts;
- coverage report (published at `reports/site/coverage.html`, generated from the machine-readable map);
- methodology and limitations;
- model capability profiles (published at `reports/site/profiles.html`, generated from the live profile JSON);
- instruction effectiveness;
- regression and release readiness;
- manual testing guides;
- evidence and limitations.

Do not publish empty sections. Tables must have accessible headers and a
machine-readable download. Charts cannot be the only access to information.

## 15. Implementation status

| Deliverable | Status |
|---|---|
| Repository assessment and architecture | This document |
| Two realistic scenarios | Implemented as prompts and contracts |
| Scenario runner | Implemented: isolated prompt, external command, HTML extraction and provenance; `--evaluate` runs the implemented subset and records it |
| Theme site evaluator | Implemented for a subset across all local HTML pages: landmarks, language, headings, link/control names, labels, live regions, axe contrast, reflow, target size and spacing, forms errors, keyboard reachability/order, sampled focus, emulated colour scheme. Reference fixture: 19 passed, 0 failed, 4 not tested, 1 not applicable. |
| Dynamic-form evaluator | Implemented for a subset: structure, names, labels, fieldset legends, unique ids, visible progress, live regions, errors, reflow, target size and spacing, contrast, focus, tab reachability, reference journey and a discovery-based journey for generated forms. Reference fixture: 23 passed, 0 failed, 3 not tested, 1 not applicable. |
| Live model run on the new scenarios | **Five exploratory runs** (`deepseek-flash` through DSH subagents): theme baseline 21/0/3/0/0; theme guided 20/0/3/0/1; dynamic form baseline 20/0/4/1/2; dynamic form guided 20/0/4/1/2 and repeat 18/0/5/1/3; small controls meet the geometric 2.5.8 spacing observation. One release-readiness run: 2/2 planted families, not-ready recommendation, one unsupported finding. One run per condition plus one repeat; no statistical comparison. |
| Guided vs baseline comparison | Theme: **0 improved, 0 regressed, 0 newly tested, 1 lost evidence, 20 unchanged passed, 3 unchanged not passed**. Form run 1: **1 improved, 0 regressed, 1 lost evidence, 0 newly tested, 19 unchanged passed, 6 unchanged not passed**; form repeat: **0 improved, 0 regressed, 2 lost evidence, 0 newly tested, 18 unchanged passed, 7 unchanged not passed**. No stable guidance effect. |
| Versioned evaluation contracts | Implemented and validated |
| Executed assertion subset | Theme reference fixture: 19 passed, 0 failed, 4 not tested, 1 not applicable; form reference: 23 passed, 0 failed, 3 not tested, 1 not applicable |
| Runner infrastructure smoke | Both scenarios executed end to end with a labelled deterministic stub: theme 19/0/4/1, form 23/0/3/1. Not model output. |
| Regression stages | Six controlled theme stages executed: motion and target-size regressions detected and resolved; no model involvement. |
| Expectation coverage mapping | 34/37 covered; 3 intentionally uncovered |
| Engineering behaviour assertions | Defined and scored by a tested scorer; no live run supplied an actions record |
| Multi-stage regression pilot | Mechanics pilot executed; ordinary stages not implemented |
| Release-readiness pilot | One live review run executed: 2/2 planted families, not-ready recommendation, one unsupported finding; runner and synthetic tests added |
| Manual testing guides | Two examples implemented and validated for required fields and claim limits |
| Model profile schema, builder and example | Implemented; one live exploratory profile populated from five runs |
| Release-readiness scorer | Implemented heuristically and tested with synthetic responses; not a release decision |
| Release-readiness runner | Implemented: disposable fixture, prompt execution, page preservation, heuristic scoring, axe and keyboard observation deltas; full new-defect measurement not implemented |
| Engineering-behaviour scorer | Implemented for recorded actions and final response; missing action records are not-tested |
| Instruction effectiveness/lifecycle | Methodology, eight ablation groups and lifecycle vocabulary defined; no ablation run executed |
| Published website | Engineering-evaluation section plus generated coverage and model-profile pages, linked from the index and covered by page-level checks. |
| Sustainable execution strategy | Documented; budgets not enforced by a scheduler |
| Evidence exchange interfaces | Documented with actual revisions; reference-only example and validator implemented, no producer adapters |
| ACCESSIBILITY.md recommendations | [Proposals](./ACCESSIBILITY_MD_RECOMMENDATIONS.md) |

## 16. Limitations

- The live evidence is five exploratory runs and one release-readiness run. There is one run per condition plus one guided-form repeat, no statistical comparison and no stable guidance effect. Do not generalise from them.
- The assertion catalogues are definitions, not executable checks.
- The scenario runner isolates the prompt and extracts HTML, but the agent
  command is not sandboxed.
- The theme and form evaluators implement subsets only. On the hand-authored
  reference fixtures they pass 19 and 23 checks respectively and leave 4 and 3 not tested. That is reference-fixture evidence, not a model result or a
  conformance claim.
- The form evaluator exercises the reference journey, but not async states,
  browser back, screen-reader announcement, or arbitrary generated implementations.
- The 3 uncovered expectations are release/regression areas.
- Coverage is not implementation evidence.
- No manual, assistive-technology or disabled-user testing has been performed.
- The model profile example is illustrative only.
- Guidance-effectiveness and ablation experiments are defined but not executed.
- Producer adapters are not implemented; evidence exchange is reference-only.
- The published website reports coverage and the model profile, not every raw evaluation artifact.
- Cross-project integration is documented, not implemented.
