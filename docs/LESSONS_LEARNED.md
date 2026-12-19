# Lessons Learned

Dated, scoped records of what worked, what was corrected, and what remains
unverified. This is not a second policy document.

## 2026-12-09: preference-aware alignment

**Scope:** synchronize `accessibility-skills` with preference guidance published
in `ACCESSIBILITY.md` at `fe19eb2`; no new preference skill.
**Starting commits:** skills `5f1a086`, canonical `fe19eb2` (content commit
`438f874`; repair-catalogue preference commit `3dafd0a`).

### What worked

1. **Check the actual canonical HEAD before assuming a proposal is unimplemented.**
   The preference policy, palette contracts, laboratory, System Colour
   Observatory, browser-preference inventory and CVD analysis were already
   implemented and merged. Treating them as “proposed” would have produced
   invented guidance and duplicated data.

2. **Use a clean clone at the exact revision for sync review.** The local
   canonical checkout was on a different branch with uncommitted changes.
   Comparing against its working tree would have mixed review targets. A
   detached clone at `fe19eb2` kept the diff and vocabulary checks reproducible.

3. **Let ownership decide the edit.** The useful changes were procedures:
   precedence, native-before-custom choices, evidence boundaries and routing.
   The palette values, laboratory, observatory and CVD algorithm stayed
   canonical. No new preference skill, dataset, simulator or resolver was
   justified.

4. **Audit the instructions that were already there.** The most consequential
   corrections were pre-existing:
   - `prefers-reduced-data` was treated as a minor feature with CSS; canonical
     policy defers it and warns against adding a dependency.
   - The selected theme control used `forced-color-adjust: none`; canonical
     policy keeps `auto` by default.
   - `light-dark()` was described as the primary token mechanism; canonical
     policy evaluates it but requires a testable contrast × scheme matrix.
   - Charts called Okabe-Ito/ColorBrewer “colorblind-safe palettes”; a palette
     is a starting point, not proof.

5. **Vocabulary drift is not limited to the obvious files.** The repair
   catalogue changed between `f2371e5` and `3dafd0a` to add optional
   `preferences.mediaFeatures` and a `preference` retrieval filter. The additive
   schema did not require skill edits, but it did require a recorded review and a
   vocabulary revision update. `sync:validate` caught this only after a clean
   run; do not stop at the four primary guide diffs.

6. **Narrow routing is a correctness fix, not just a token optimization.**
   “Load this skill whenever the project contains text…” caused the full
   contrast procedure to load for nearly every task. The general skill already
   carries the cross-cutting baseline; specialist procedures can be loaded when
   the decision is actually present.

7. **Hand-authored reference fixtures are useful for asserting wording, and
   must be labelled as such.** The 14 preference scenarios and 83 assertions
   prove the manifest and expected vocabulary are consistent. They do not prove
   that a model follows the skill. The report must keep that distinction.

### What almost went wrong

- **Assuming preference features were only proposed.** The local canonical
  branch name and uncommitted README suggested ongoing work. The merged `main`
  was the authority.
- **Duplicating the policy in three skills.** Precedence, `custom` and forced
  colours recur in contrast, theme and personalization procedures. Standalone
  clarity justified short summaries, but the full policy stayed a canonical
  reference; duplicated theme CSS and reduced-data implementation were removed.
- **Treating “AAA” as a blanket ratio.** SC 1.4.6 is text; SC 1.4.11 remains
  3:1 with no AAA counterpart. The skills now state this explicitly.
- **Treating forced colours as “high contrast.”** The canonical record shows
  forced palettes can be increased, reduced or custom. The skills now require
  both light and dark forced-palette testing where available.
- **Claiming a palette guarantees colour independence.** Non-colour cues and
  rendered verification carry the meaning, not the palette name.
- **Letting stored-response scores stand in for model evidence.** 604/604 is a
  deterministic fixture result, not an accessibility or model-effectiveness
  result.

### What remains unverified

- No live model run against the updated skills. The Cloudflare adapter is
  mock-tested only; no Cloudflare credentials were configured.
- No native browser or operating-system testing of system colours, forced
  palettes, `custom` contrast, inverted colours or reduced transparency.
- No assistive-technology testing.
- No evaluation with people with low vision, colour-vision deficiency,
  photophobia or cognitive disabilities.
- Token figures use `characters / 4`; no tokenizer was run.

### Rules for the next preference sync

1. Run `sync:status` and `sync:list`; use a clean canonical clone at `main`.
2. Read `PREFERENCE_POLICY.md`, `AGENT_CONTEXT.md`, `browser-preferences.json`,
   and the relevant topic-guide diff before editing.
3. Separate implemented, proposed, unsupported and untested behaviour.
4. Change procedures, not canonical datasets. No new preference skill without
   evidence of an independent workflow.
5. Review the repair-catalogue `preferences` change and update the vocabulary
   revision, even when the schema change is additive.
6. Prefer CSS media queries and native controls; keep `forced-color-adjust:
   auto`; system colours are not fixed values.
7. Keep AA mandatory, enhanced targets separate, and never invent a AAA
   non-text ratio.
8. Record real model, browser and AT evidence separately from deterministic
   reference fixtures.

### Related records

- [Preference ownership](./ARCHITECTURE.md#preference-ownership)
- [Shared vocabulary review](../VOCABULARY_SYNC.md)
- [Preference evaluation fixtures](../evals/preferences/evals.json)
- [Evaluation limits](./EVALUATING_AGENT_ACCESSIBILITY.md)

## 2026-12-09: page-level evaluation

**Scope:** add rendered generation and repair-precision cases without creating a
second model harness.

### What worked

1. **Separate generation from scoring.** The existing adapter produces the
   response; the existing Playwright/axe setup evaluates it. No new model runner
   or scoring engine was needed.
2. **Pin and read the external training app.** The goose case reads
   `record-a-goose-sighting` at `fef5019`, proves the baseline still reproduces
   the two named defects, applies a surgical reference patch, and checks that
   unrelated links, details, and form action survive.
3. **Reference fixtures test the checks, not the model.** A passing page fixture
   shows that the assertions, dark-mode emulation, forced-colours query, reflow
   measurement, and axe integration run. It is not evidence of generation
   quality.
4. **Record the external dependency honestly.** The goose test skips when the
   checkout is absent and never clones or modifies the app. CI therefore does
   not silently claim coverage it did not run.
5. **Keep the corpus with the skills.** Prompts, fixtures, adapters, and rendered
   checks stay in this repository; the canonical guide should link to them, not
   copy them.

### What to watch

- A single page and a single pair of defects are templates, not a benchmark.
- Chromium-only results do not transfer automatically to Firefox, WebKit, native
  Safari, Windows Contrast Themes, or assistive technology.
- A model can pass the two named DOM checks while introducing visual or
  interaction regressions elsewhere; the case does not cover the other declared
  goose defects.
- Real model runs need multiple samples and cost recording before any
  comparative claim.

## 2026-12-09: first live page-level smoke

**Scope:** four Cloudflare Workers AI calls, one 8B model, one sample per
condition. Results:
[`evals/page-level/results/cloudflare-2026-12-09/`](../evals/page-level/results/cloudflare-2026-12-09/README.md).

- **A missing selector must be a failed check, not a crash.** The first
  generated page omitted `.button`; the evaluator timed out instead of recording
  the failure. The runner now reports missing elements as `selector missing`.
- **Literal assertions can reject a valid repair.** The repair model used
  “geese preference” instead of “you like geese”. That is semantically valid for
  the field; the check now accepts equivalent field names but still rejects
  “biscuits”/“cake” and misleading labels.
- **Generation and repair are different evidence.** The 8B model produced
  incomplete, externally-styled pages in both conditions, while the repair case
  fixed both named DOM defects under the skill. One sample cannot establish a
  skill effect.
- **Cost accounting is still missing.** The adapter records request count but
  discards provider usage/token fields. Add usage capture before comparing cost
  or pass@k.
- **The strongest signal is precision, not prose.** The repair case caught a
  misleading hidden label that a text-only assertion would have missed.

## 2026-12-09: open-model comparison

**Scope:** Llama 3.1 8B, Llama 3.3 70B, Qwen2.5 Coder 32B and Mistral Small
24B; three page-level cases; one sample per model/case.

- **Equal totals hide different barriers.** All four confirmation runs scored
  11/14, but failed for different reasons: contrast, target size, dark mode or
  reflow. A single total is not a diagnosis.
- **The two-defect repair is now a ceiling.** Every condition-D model passed
  3/3; the 8B control was 2/3. The case is useful as a baseline but no longer
  distinguishes models.
- **Generation is the discriminating task.** Chart scores separated models at
  12/19, 16/19 and 17/19; Qwen returned no response twice. Confirmation was a
  tie.
- **Provider failures are not scores.** A `fetch failed` with no response must
  be recorded as unavailable, not 0/19.
- **Checks must describe requirements, not implementation.** Requiring
  `main#main`, a `.button` class, or a particular `h1` wording marked correct
  pages as failures. The checks now accept any one `main`, a skip link that
  targets an existing element, a role/name primary action, and semantic heading
  text.
- **The Microsoft report is directionally useful, not comparable.** Its
  12% → 60% → 86% ladder supports instruction/skill design; its review turn
  costs about double for +5.6pp. Our next run needs samples, pass@k, usage
  capture, and a generation/review split. See
  [`reports/analysis-microsoft.md`](../reports/analysis-microsoft.md).

## 2026-12-09: review scorer integrity

**Scope:** the 18-call review pilot, its original v1 scores, and the corrected
v2 reassessment under
[`evals/review/results/cloudflare-2026-12-09/reassessments/`](../evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/README.md).

- **Whole-response keyword matching is not a review scorer.** The v1 scorer
  searched every field of every finding for `biscuit` or `cake`. It credited
  `defective-ours-2` even though the proposed repair kept the semantic error.
  Score the finding's location, diagnosis, repair and regression risk
  independently.
- **A correct diagnosis does not imply a correct repair.** The biscuit response
  identifies a real link-purpose barrier but proposes “Change your biscuit
  preference”. That is a partial diagnosis and a harmful repair, not a success.
- **Equivalent wording must be accepted.** A finding that says the hidden suffix
  names the wrong answer is a correct diagnosis even without the fixture's exact
  words. Use concept groups, not a single keyword.
- **A clean axe result is not a clean accessibility result.** The clean fixture
  is axe-clean but has placeholder links and a placeholder form. Classify
  functional limitations separately instead of calling them false positives.
- **A heading-level jump is not automatically a WCAG 1.3.1 failure.** Verify the
  structure, then require judgment about the intended hierarchy and user impact.
- **Provider failures are unavailable, not zero.** A failed call must never be
  converted into an accessibility quality score.
- **The corrected reading changed the pilot conclusion.** The control condition
  identified both planted families in all three samples, although only one fully
  diagnosed both. The original statement that no condition found both is not
  supported. This is an evaluation-method finding, not a package ranking.

## 2026-12-09: planted-defect fingerprints, evidence packs and adjudication

**Scope:** canonical fingerprinting of the 19 upstream Record a Goose Sighting
issues, the review adjudication queue, review evidence packs, and the CLI path
fixes.

- **Reuse the canonical fingerprint profiles.** Planted-defect identity uses
  `a11y/pattern/v1` and `a11y/occurrence/v1` from `ACCESSIBILITY.md`, not a new
  project hash. Import the canonical `fingerprint-core.mjs`; do not hand-type or
  shorten the authoritative 64-character values.
- **Fingerprint identity is not provenance.** The pattern excludes revision,
  date, theme, browser, severity and WCAG mapping. The sidecar records the
  upstream issues hash and profile revision separately. A changed manifest must
  fail closed until the sidecar is regenerated.
- **A planted defect is not an engine finding.** The evaluator matches engine
  observations by route and rule signal, then reports the planted occurrence.
  `not-automatable` is neither a pass nor a miss. `unplanned` findings are
  highlighted, not counted as false positives.
- **The upstream manifest is the source of truth.** The sidecar stores only
  identity and occurrence metadata. Do not copy the 19 issue descriptions into
  this repository. Local overrides add selectors or signals without replacing
  the upstream inventory.
- **The review fixture is a reduced copy.** Its two defects map to the upstream
  `check-heading-order` and `check-hidden-change-text` issues. The hidden-text
  issue has two occurrences, so it has two pattern and occurrence fingerprints.
- **Evidence packs must show evidence, not a decision.** The pack shows the
  current markup, matching CSS, accessibility tree, focus measurements,
  light/dark/forced screenshots and the proposed repair. The proposed repair is
  not applied; free-text fixes are not executable patches.
- **Human review status must be computed.** `humanReviewed` requires a human
  author, a rationale, a date and evidence references for every finding. AI
  labels are rejected as authors. `fullyResolved` is separate from
  `humanReviewed`; open questions keep precision `null`.
- **Tests must not assume the initial state.** The first decision broke tests
  that expected an empty `decisions.json` and a `PENDING` status. Compare the
  committed status with the generated status instead of asserting `0/70` or
  `PENDING`.
- **Placeholders are shell hazards.** `/path/to` values fail at runtime, and
  `<sha>` is input redirection to zsh, not an argument. Prefer automatic
  revision detection; reject placeholders and missing files with a clear
  message instead of a stack trace.
- **Merged branches disappear.** After a PR merge, the remote feature branch may
  be deleted; `git pull` on that branch fails. Switch to `main`, pull, then
  delete the local merged branch.
- **Verify the current branch before committing.** A concurrent branch switch
  caused a commit to land on `feat/executed-evidence-collaboration`. The commit
  was moved to the intended branch and the user's branch was restored. Check
  `git branch --show-current` before staging; use a separate worktree when
  preparing docs while another branch has uncommitted work.
- **Leave unrelated work alone.** Uncommitted factorial results and a modified
  `docs/FACTORIAL_PILOT_RESULTS.md` were not part of the wrap-up. Cleanup should
  delete only verified-merged branches and prune refs, not someone else's
  working tree.

## 2026-12-19: issue 66 — false passes from help text and negated notes

**Scope:** follow-up to the merged engineering evaluation framework
([PR #65](https://github.com/mgifford/accessibility-skills/pull/65)), after
[issue #66](https://github.com/mgifford/accessibility-skills/issues/66) identified
two ways the scorers could credit work that did not happen. Fixed in
[PR #67](https://github.com/mgifford/accessibility-skills/pull/67).

- **A present marker is not new feedback.** The theme `forms.errors` check
  counted any `aria-describedby` element as an error marker. A form with help
  text already linked therefore passed even when an invalid submit produced no
  feedback. Snapshot alert text, `aria-invalid` state and described-by text
  before and after submit; pass only on a new or changed signal. A positive
  control whose feedback appears on submit must still pass.
- **Negation is not evidence.** A keyword match on “keyboard” credited
  `"keyboard testing was not run"` as a recorded keyboard test. Exclude negated
  statements from positive action matching and apply the same interpretation in
  both the verification scorer and the engineering-behaviour scorer.
- **Always pair a negative control with a positive control.** A negative-only
  check can be satisfied by making the scorer always fail. The issue-66 suite
  tests both sides: help-only versus feedback-on-submit, and negated note versus
  recorded keyboard action with an observed result.
- **Read the linked issue before merging the PR.** PR #65 was merged before
  issue #66 was read, so the correction required follow-up PR #67 and another
  push instead of a pre-merge commit. Check linked issues and review comments
  before merging; do not rely on the PR being the first place the concern
  appears.
- **Re-evaluate stored reports after changing a scorer.** Theme baseline/guided
  and controlled-regression reports were checked after the fix; their summaries
  did not change, so stored scores remained valid. If a summary changes,
  regenerate the affected reports or mark them for rerun; do not silently keep
  stale scores.
- **Separate the deterministic controls from model evidence.** Issue-66 fixtures
  are regression controls, not model runs. No model evaluation was rerun and no
  ranking conclusion changed.

### Related records

- [Issue #66](https://github.com/mgifford/accessibility-skills/issues/66)
- [PR #67](https://github.com/mgifford/accessibility-skills/pull/67)
- [Control fixtures](../tests/fixtures/issue-66/)
- [Regression controls](../tests/test-issue-66-false-passes.mjs)
- [Engineering completion report](./ENGINEERING_EVALUATION_COMPLETION.md)
