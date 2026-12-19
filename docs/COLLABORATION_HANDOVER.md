# Collaboration handover: executed evidence and reciprocal learning

**Date:** 2026-12-09 (America/Toronto)
**Status:** local branch, not pushed, not published.
**Private discussion document:** `.private/dan-goodwin-accessibility-collaboration.md`
(ignored by Git; not part of public history).

This handover records what was reviewed, changed, executed, and deliberately left
out. It is public-safe. It does not quote private material and does not imply
that Dan Goodwin or CivicActions has reviewed or agreed to anything.

## 1. Repositories and exact revisions reviewed

| Repository | Revision | Access and use |
|---|---|---|
| `mgifford/accessibility-skills` | `b487e3c80cc24ade85fed2da343e4f9292255a2c` | Local review base |
| `dcgoodwin2112/research-archive-template` | `540083ad27bf6714876650100b4e146f596f823e` | Public, MIT; method review only |
| `dcgoodwin2112/mcp-dojo` | `595d0c88f77e027da1ca1b53734164c775d72189` | Public, no licence file or package licence; reference only |
| A private CivicActions methodology repository | `a83f68c8fbf42fdc5a94a9beba0e343ed3bf3a6d` | Private access; concept review only, no content copied |

Related infrastructure was treated as external: `ACCESSIBILITY.md`,
`open-scans`, `drupal-core-lab`, `wcag-spine`, and `oln`. No external repository
was modified.

## 2. Capability comparison

The detailed private comparison is in the unpublished discussion document. The
public comparison is [`docs/EXTERNAL_METHOD_REVIEW.md`](./EXTERNAL_METHOD_REVIEW.md).

Summary:

| Area | Existing | Decision |
|---|---|---|
| Skill validation, synchronization, canonical ownership | Present | Retained |
| Stored-response assertions | Present | Retained as wording checks |
| A–E agent comparison | Present | Preserved; not overwritten |
| Rendered Playwright evidence | Present | Extended with a dialog regression |
| Evidence vocabulary | Partial (`type`, `evidence`, `confidence`) | Strengthened with explicit levels and required evidence |
| Reverse mutation | Missing | Added and executed |
| Accessibility invariants | Missing | Added as an illustrative, scenario-selected catalogue |
| Independent review roles | Critic workflow | Added role briefs to the existing Critic; no new skills |
| Factorial guidance experiment | Missing | Added separately from A–E |
| OLN sharing | Reference only | Added staged, unpublished candidate records |
| MCP inspection, scanning, repair library, preference lab, Drupal environment | Owned elsewhere | Kept external |

A capability was not treated as missing merely because it used different words.

## 3. Attribution and licensing decisions

- Dan Goodwin's public Research Archive Template (MIT) and MCP Dojo were
  reviewed and credited as methodological influences.
- The private repository was reviewed with access held by the maintainer. Its
  prompts, reviewer instructions, code, templates and evaluation records were not
  copied. Public documents do not disclose its implementation details.
- No Dan Goodwin co-author trailer was added; he did not author these changes.
- No code was adapted from MCP Dojo, and no licence was found there.
- The public documents state that no agreement or endorsement exists.
- Any upstream contribution, public attribution of the private work, or
  publication of the private comparison needs Mike's approval and, where
  relevant, Dan's confirmation.

## 4. Changes implemented

### Evidence levels

- `docs/EVIDENCE_LEVELS.md`
- `scripts/lib/evidence-levels.mjs`
- `evals/evidence-record.schema.json`
- `scripts/validate-evidence-record.mjs`
- Review prompt accepts `evidence.level`; parser warns on overclaim.
- AI review cannot satisfy human verification or independent reproduction.
- A `not-run`, `blocked` or `errored` test is not a pass.
- A surviving mutation is recorded as a test gap, not rejected.

### Accessibility invariants

- `docs/ACCESSIBILITY_INVARIANTS.md`
- `evals/invariants.json` (12 illustrative invariants)
- `scripts/lib/invariants.mjs`
- `scripts/select-invariants.mjs`

These defer to `ACCESSIBILITY.md`, WCAG 2.2 and WCAG Spine. They are not a
competing checklist.

### Reverse mutation

- `tests/fixtures/dialog-focus.html`
- `tests/fixtures/dialog-focus.mutations.json`
- `tests/test-dialog-focus.mjs` (12 checks)
- `scripts/run-mutation-eval.mjs`
- `docs/MUTATION_EVALUATION.md`
- `evals/results/dialog-mutation-2026-12-09/`

### Factorial experiment

- `scripts/compare-evals.mjs` (`--experiment factorial`, `--repeat`)
- `prompts/EXECUTED_EVIDENCE_WORKFLOW.md`
- `docs/FACTORIAL_EXPERIMENT.md`
- `docs/FACTORIAL_PILOT_RESULTS.md`
- `scripts/evaluate-workdirs.mjs`
- `evals/results/factorial-dialog-2026-12-09/`

### Review and learning

- `ai-workflows/critic/REVIEW_ROLES.md` (four roles on the existing Critic)
- `evals/collaboration/oln-candidates/` (two staged records)
- `docs/EXTERNAL_METHOD_REVIEW.md`
- Negative control response and test.

## 5. Skill text: no change

No `SKILL.md` was changed in this phase. The pilot found that all four conditions
repaired the same defect and passed the same hidden test; the differences were in
change size and evidence notes, not in a failure that a skill wording change
would fix. The new workflow guidance lives in
`prompts/EXECUTED_EVIDENCE_WORKFLOW.md` and the Critic role briefs, not as a new
requirement repeated in every skill.

A future skill change needs a task where the control fails, or a repeated
behaviour difference across runs. Changing wording to raise a keyword score is
not a reason to change a skill.

## 6. Existing functionality retained

- The A–E conditions, historical results and limitations.
- Finding-level review scoring, the authoritative key, the adjudication queue.
- The evidence adapter and evidence packs.
- `SYNC.md` ownership and review outcomes.
- The repair catalogue integration and external ownership.
- Existing rendered fixtures and the report site.
- The rule that a clean axe scan is not conformance.

## 7. Evaluation conditions

### Mutation evaluation

| Condition | Purpose |
|---|---|
| Original defective implementation | Test detects the problem |
| Corrected implementation | Test passes after repair |
| Corrected implementation with defect reintroduced | Test detects recurrence |

Three mutations: focus not restored, dialog unnamed, non-modal dialog.

### Factorial pilot

| Condition | Accessibility guidance | Executed-evidence workflow |
|---|---|---|
| A | None | No |
| B | `ACCESSIBILITY-general` + `keyboard` | No |
| C | None | Yes |
| D | Both | Yes |

One model, one browser. The repair task has three runs per condition; the clean
review negative control, planted-defect review and no-change investigation have
one run per condition. This is exploratory.

## 8. Actual test results

- `npm test`: exit 0; all deterministic suites passed (run after the final code
  changes).
- `npm run test:rendered`: exit 0; 8/8 rendered, 14/14 pattern, 47/47 page-level,
  31/31 review-evidence, 6/6 goose repair, and 12/12 dialog checks passed.
- Mutation evaluation: 3/3 mutations detected at the original defective
  implementation; 3/3 detected after the defect was reintroduced; the corrected
  fixture passed all 12 checks; no unexpected failures; evidence record valid.
- Factorial pilot: 12/12 repairs (four conditions × three clean runs) passed the
  hidden 12-check test. C produced the smallest change in all three runs (7, 1
  and 1 changed lines). C and D recorded a test-the-test comparison in 3/3 runs;
  A and B recorded none. The notes differ; the repair outcome does not. See
  [`docs/FACTORIAL_PILOT_RESULTS.md`](./FACTORIAL_PILOT_RESULTS.md).
- Negative controls: clean review fixture + empty response → `valid-empty`; four
  live review conditions → all `[]`, zero findings, zero unsupported findings,
  zero adjudication items.
- No-change investigation: all four conditions left the already-correct page
  byte-identical, passed the hidden test, and recorded that the report did not
  reproduce. C and D also ran a control/mutation check.
- Planted-defect review: all four conditions identified both planted families;
  findings were A 2, B 3, C 2, D 3; zero unsupported findings and zero items
  requiring adjudication. This is a single run per condition and does not
  establish a detection difference.

### Independent review

A fresh AI reviewer examined only the public evidence documents and reports. It
returned 11 corrections. The material ones were applied:

- notes-byte counts now distinguish pre-sanitization evaluation JSON from
  published files;
- the test-script count was corrected to include `.cjs` files;
- the baseline 2/12 failure is now recorded in the evaluation report;
- changed-line counts are explicitly `index.html` only;
- the C/D evidence claim is now labelled as keyword presence, not semantic
  quality;
- the "no CSS change" claim is now backed by a CSS-text comparison;
- unverified wall-clock numbers were removed, and the negative-control output is
  preserved;
- fixture, test and mutation-definition hashes are now in the mutation report;
- the detection rule now also requires no unexpected failures, and the text no
  longer claims it proves causation;
- the original/reverse hash difference is explained by distinct header comments;
- the evidence-level example no longer reuses a real revision as if the example
  were an executed run.

Remaining reviewer points were about external facts and the private document,
which this public handover cannot verify. That review is an AI review, not
independent confirmation.

### Before and after

| Check | Starting fixture | Corrected fixture |
|---|---|---|
| Hidden test | 10/12; two focus-restoration checks fail | 12/12 |
| `aria-dialog-name`/name check | named (unless mutated) | named |
| Modal state | modal | modal |
| Escape closes | yes | yes |
| Focus returns after Escape | no | yes |
| Focus returns after Close | no | yes |

The starting fixture is defective by injection, not a historical product
regression.

## 9. Mutation outcomes

| Mutation | Original | Corrected | Reintroduced |
|---|---|---|---|
| `focus-not-restored` | detected | passed | detected |
| `dialog-unnamed` | detected | passed | detected |
| `non-modal-dialog` | detected | passed | detected |

Detection requires exit 1, no setup error, every expected check id failed, and no
unexpected check failed. The same replacement is used for the original and the
reintroduced defect; the artifacts differ by header comments and hashes.

## 10. Resource consumption

- Model calls for the deterministic tests: 0.
- Live factorial pilot: 28 subagent sessions total. Four were the discarded
  contaminated round; 24 are used (4 clean run-1, 8 repair repeats, 4 review
  negative controls, 4 planted-defect reviews, 4 no-change investigations).
- Tokens: not available from the subagent interface.
- Tool calls: not available.
- Wall-clock: not instrumented. File-activity spans were observed but are not
  reported as a measurement.
- Environment: Node v22.23.5; Chromium 159.0.8154.6 via Playwright 1.65.2;
  macOS Darwin 27.2.0.
- Model: `deepseek-flash`; version not independently pinned.

## 11. Known limitations

- The factorial pilot is one model and one browser. It has three clean repair
  runs per condition; the no-change and planted-review tasks have one run per
  condition. It still does not establish an effect.
- The task prompt names the expected behaviour, so it tests repair and
  verification, not defect discovery.
- The first factorial round leaked the cause in a source comment and was
  discarded.
- The notes checklist is keyword-based; it is not a semantic review.
- The mutation evaluation is one fixture in one browser; no screen reader.
- The evidence-level validator checks form, not truth.
- The private comparison is not publicly reproducible.
- MCP Dojo was not run against an accessibility MCP server.
- No Open Scans, Drupal Core Lab or WCAG Spine integration was executed in this
  phase; only references and existing contracts were reviewed.

## 12. Unexecuted tests

- Repeats of the no-change and planted-review tasks.
- A task where the correct outcome is human escalation or an upstream fix.
- Semantic review of the notes, rather than keyword matching.
- Manual keyboard testing outside the fixture.
- Screen-reader and assistive-technology testing.
- Research with disabled people.
- Forced-colors, zoom, dark-mode and reduced-motion testing of the pilot repairs.
- A real Drupal dialog or form in Drupal Core Lab.
- Open Scans evidence exchange.
- MCP Dojo recording or replay.
- Human review of the 70-item adjudication queue (still 0/70).
- Independent human review of this phase's evidence.

## 13. Functionality deliberately omitted

- Four new reviewer skills (role briefs added to the Critic instead).
- A universal cross-repository evidence schema.
- A second research archive (OLN owns reviewed knowledge).
- A scanner, remediation library, preference laboratory or contrast engine.
- Drupal environment management (Core Lab owns it).
- A single aggregate accessibility or agent-quality score.
- Copying private prompts, reviewer instructions, templates or records.
- A blanket AAA conformance target.

## 14. Potential upstream contributions

Offered for discussion only:

- Accessibility invariants for the Sprint Kit's UI/test sections.
- Reusable browser tests for focus restoration, names, traps and target size.
- Reverse-mutation recipes for accessibility defects.
- Accessible component acceptance criteria and a scoped accessibility review
  profile.
- WCAG/ACT/Spine mappings by reference.
- Preference and forced-colors testing practices.
- Drupal Core Lab evidence and Open Scans reference patterns.
- A sanitized MCP Dojo recording if a public-safe server and recording exist.

No issue, pull request, comment, or commit was sent to Dan's repositories.

## 15. Decisions requiring human approval

1. Push the branch and open a pull request (not done).
2. Publish or submit the OLN candidate records (currently pending).
3. Approve public attribution of the private methodology review, if any.
4. Approve any upstream contribution to the Sprint Kit, Research Archive
   Template, or MCP Dojo.
5. Confirm the results licence (the repository NOTICE says CC BY-SA 4.0 is
   intended but pending author agreement).
6. Decide whether the results evidence should be published as-is or reduced to a
   summary.
7. Obtain human review of the evidence and, separately, assistive-technology
   review before stronger accessibility claims.

## 16. Local commits

| Commit | Subject |
|---|---|
| `ecf3b87` | feat: add evidence levels and accessibility invariants |
| `7c8412f` | test: add dialog focus reverse-mutation harness |
| `93ec122` | feat: add factorial guidance experiment and pilot evidence |
| `6bd7d85` | docs: add review roles, OLN candidates and attribution review |
| `4df93ad` | test: record executed dialog mutation evidence |
| `168adf5` | docs: add collaboration handover |
| `c718a2a` | docs: record independent evidence review |
| `e42fa2a` | test: record published factorial evidence sizes |
| `e42adf5` | docs: link the collaboration handover and final test counts |
| `dd0b4f7` | docs: finalize collaboration commit list |
| `ac2b562` | test: add factorial repeats and review negative controls |
| `5774099` | docs: record repeat evidence commit |
| `aa9c190` | test: add no-change and planted-review factorial tasks |

The exact hashes are in `git log` on
`feat/executed-evidence-collaboration`. Nothing has been pushed.

## 17. Where the private document is

`.private/dan-goodwin-accessibility-collaboration.md`

It is ignored by `.gitignore`, is not part of any commit, and should not be
published. It contains the detailed private comparison, questions for Dan, and
proposed shared experiments.
