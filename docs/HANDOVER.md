# Handover: evaluation integrity, adjudication and planted-defect fingerprints, 2026-12-09

**Repository-state snapshot:** 2026-12-09 (America/Toronto). This is a dated
record, not a timeless description.

## Where things stand

| Item | State |
|---|---|
| `main` before this phase | `37e2475` — merge commit for PR #62 |
| PR #55 | **Merged** 2026-12-09T13:29:29Z. The previous handover said it was unmerged; that was outdated. |
| PR #56 | **Merged** 2026-12-09T14:52:45Z. Corrected scorer, versioned reassessment, dashboard labels. |
| PR #57 | **Merged** 2026-12-09T15:59:31Z. Human adjudication queue, validator, status and dashboard labels. |
| PR #58 | **Merged** 2026-12-09T16:38:36Z. `--next` and `--decide` commands. |
| PR #59 | **Merged** 2026-12-09T18:09:53Z. First human decision (`defective-ours-2#3`), state-aware tests, dashboard update. |
| PR #60 | **Merged** 2026-12-09T18:10:10Z. Review evidence packs and author/date defaults. |
| PR #61 | **Merged** 2026-12-09T23:30:32Z. Canonical planted-defect fingerprints and engine-coverage evaluator. |
| PR #62 | **Merged** 2026-12-10T02:16:18Z. Clear planted-defect CLI paths and automatic revision handling. |
| Current change | Branch `docs/wrap-up-2026-12-09`; [PR #63](https://github.com/mgifford/accessibility-skills/pull/63) |
| Collaboration work | Local branch `feat/executed-evidence-collaboration`; see [Collaboration handover](./COLLABORATION_HANDOVER.md). Not pushed. |
| Report site | <https://mgifford.github.io/accessibility-skills/> |
| Code licence | AGPL-3.0 |
| Results licence | Intended CC BY-SA 4.0, still pending author agreement; see `reports/NOTICE.md` |
| New model calls in this phase | **0** |
| New inference cost | **None** |

PR #55 added the review fixtures, the v1 keyword scorer, the 18-call Cloudflare
pilot, the original per-sample scores, and the original handover. PR #56 corrected
the scorer and published a versioned reassessment. PR #57 added the human
adjudication queue, validator and generated status. PR #58 added `--next` and
`--decide`. PR #59 recorded the first human decision. PR #60 added review evidence
packs and author/date defaults. PR #61 connected the fixtures to the upstream
Record a Goose Sighting planted-defect manifest and the canonical fingerprint
profiles. PR #62 made the fingerprint and evaluator CLIs fail clearly on
placeholder paths and auto-detect the issues revision. This final phase records
the lessons, cleans up merged branches, and leaves the remaining work explicit.

## What this phase implemented

### Scoring integrity

- Replaced whole-response keyword matching with finding-level scoring in
  `scripts/lib/review-scoring.mjs`.
- Added response parsing and validation in
  `scripts/lib/review-response.mjs`:
  JSON validity, recoverable formatting, schema validity, required-field types,
  selector syntax, selector existence, WCAG identifier recognition, provider
  failure, and valid empty findings.
- Kept JSON validity and schema validity separate. A provider failure is
  `unavailable`, never zero accessibility quality.
- Added independent dimensions: location, diagnosis, root cause, applicability,
  standards mapping, evidence, user impact, repair, regression risk.
- A correct diagnosis no longer implies repair credit. The biscuit repair is
  recorded as harmful with high regression risk.
- Duplicate findings are deduplicated by defect family and occurrence.
- Findings outside the planted key are classified as contradicted claims,
  misleading claims, functional concerns, enhancements, or items requiring
  adjudication. They are not automatically false positives.

### Authoritative key

`evals/review/key.json` is now schema 2.0 and authoritative. It records:

- stable defect-family and occurrence identifiers;
- affected element and semantic description;
- requirement, applicability, and conditional-requirement notes;
- acceptable equivalent diagnoses and misleading diagnoses;
- acceptable and harmful repairs;
- independent verification methods;
- non-defects, functional limitations, and enhancement opportunities.

The v1 key is archived verbatim as `evals/review/key.v1.json`. It is not edited.

### Deterministic evidence

`scripts/lib/review-evidence.mjs` is a small evidence adapter, not a scanner. It
uses Chromium through the existing Playwright dependency and reads:

- selector existence, overlap, and containment;
- the browser accessibility tree (role and computed name);
- heading order;
- rendered target size;
- focus-visible computed styles;
- skip-link focus and activation;
- axe-core colour contrast through the existing integration.

It records `inconclusive` when evidence cannot resolve a claim. It does not
establish conformance, screen-reader output, forced-colours behaviour, OS
preferences, or assistive-technology experience. The report labels rendered
Chromium evidence separately.

### Tests

- `tests/test-review-scorer.mjs` — 77 checks, no browser. Includes the biscuit
  regression, equivalent wording, diagnosis-with-bad-repair, fix-only mention,
  wrong element, self-contradiction, duplicates, invented selector,
  inapplicable criterion, empty findings, invalid objects, malformed JSON,
  unnecessary ARIA, 44px-as-AA, provider failure, recoverable formatting,
  invalid selector, unsupported criterion, clean-page false claim, occurrence
  coverage, partial repair, and conditional heading requirement.
- `tests/test-review-evidence.mjs` — 17 checks in Chromium. Proves computed
  names, heading order, target size, selector overlap, skip-link activation,
  and inconclusive outcomes.
- Both are wired into `package.json` and `.github/workflows/ci.yml`.

### Reassessment and reporting

- `scripts/reassess-review.mjs` writes the versioned reassessment to
  `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/`.
- It preserves the original `scores/` directory and the 18 transcripts.
- It writes per-response records, claim-verification records, `summary.json`,
  and a generated README with original-versus-revised tables.
- The dashboard now separates the original v1 scores from the revised v2
  assessment and labels the reassessment as AI-assisted and pending human
  review.

### Human adjudication workflow

- `scripts/adjudicate-review.mjs` generates a 70-item queue from the
  reassessment, validates a human decisions file, and supports `--next` and
  `--decide` for recording one decision without hand-editing JSON.
- `--evidence <reviewId>` writes a local review pack with the current markup,
  matching CSS, accessibility tree, focus measurements, light/dark/forced
  screenshots and the proposed repair. Packs are gitignored and are not
  decisions. `--decide` defaults the author to the authenticated `gh` login and
  the date to today, printing both explicitly.
- `evals/review/ADJUDICATION.md` defines the decision vocabulary, record
  format, priority tiers, and the rule that AI labels cannot be authors.
- `evals/review/adjudications/2026-12-09-v2/` contains the queue, empty
  decisions file, and generated status.
- Current status: **1 of 70 reviewed** (`defective-ours-2#3`); 5 critical,
  9 blocking, 54 high and 1 normal finding remain. `humanReviewed: false`;
  `fullyResolved: false`; precision `null`. No AI-authored decision is counted.
- `npm run adjudicate:check` fails if the queue or status is stale or the
  decisions are invalid. CI runs it.

### Planted-defect fingerprints

- `evals/labs/record-a-goose-sighting/` joins the upstream
  `docs/original-goose-issues.json` (19 issues) with the canonical
  `a11y/pattern/v1` and `a11y/occurrence/v1` profiles owned by
  `ACCESSIBILITY.md`.
- The sidecar has 20 occurrences because `check-hidden-change-text` has two
  Change links. The other 18 issues have one occurrence each.
- `scripts/fingerprint-planted-defects.mjs` imports the canonical
  `examples/fingerprints/fingerprint-core.mjs` from a local checkout. It does
  not maintain a second implementation and fails clearly if the checkout is
  missing.
- `scripts/evaluate-planted-defects.mjs` classifies engine observations as
  `caught`, `missed`, `not-automatable`, `signal-missing`,
  `unexpected-detection`, `needs-review`, or `unplanned`.
- Unplanned findings are highlighted for review, not counted as false
  positives. Manual-only issues are not misses.
- The upstream manifest currently marks four issues automatable:
  `document-title`, `color-contrast`, `heading-order` and `image-alt`.
- The hidden-text issue is manual-only in the upstream manifest. The review
  fixture's two hidden-text occurrences map to its two fingerprints.
- PR #62 makes the generator auto-detect the issues revision, rejects
  `/path/to` and `<...>` placeholders with a clear message, and makes `--check`
  compare fingerprints and the issues hash rather than volatile provenance
  metadata. The evaluator also reports missing files without a stack trace.
- The sidecar records the upstream issues SHA-256 and the canonical profile
  revision. A changed upstream manifest fails the evaluation until the sidecar
  is regenerated.

## Original versus reassessed pilot results

These are counts, not a composite score. The reassessment is AI-assisted
preliminary adjudication. It is not independent human review.

| Reading | Original v1 | Revised v2 |
|---|---|---|
| Control identified the heading family | 3/3 | 3/3 |
| Control identified the hidden-text family | 0/3 | 3/3 (one fully diagnosed, two partial) |
| Control repaired both families | not measured | 3/3 |
| This repository identified the hidden-text family | 1/3 | 3/3 |
| This repository fully diagnosed the hidden-text family | 0/3 | 0/3 |
| This repository repaired the hidden-text family | not measured | 2/3 |
| Zivtech single-shot identified the hidden-text family | 2/3 | 2/3 |
| Zivtech single-shot fully diagnosed the hidden-text family | 0/3 | 2/3 |
| Clean-page findings | 34 findings, no classification | 29 contradicted/misleading/not-applicable, 1 functional, 1 enhancement, 3 pending rendered verification, 0 unclassified |

Corrections worth preserving:

- The original claim “no condition found both planted defects” is **not
  supported**. The control condition identified both families in all three
  samples. Only one control sample fully diagnosed both; the hidden-text
  diagnosis was partial in the other two.
- The v1 scorer missed correct diagnoses that used words other than `biscuit`
  or `cake`, and it ignored the key's `alsoAccept` list.
- `defective-ours-2` proposed “Change your biscuit preference”. V1 credited the
  word `biscuit`; v2 records a partial diagnosis, a harmful repair, and high
  regression risk. It receives no repair credit.
- The clean fixture is axe-clean but not fully accessible. Its Change links
  target `#main`, its form is a placeholder, and it defines no complete task.
  Functional limitations are classified separately from accessibility claims.

What this still does **not** establish:

- a package winner or a model ranking;
- a statistically meaningful skill effect;
- WCAG conformance;
- screen-reader or assistive-technology behaviour;
- that the zivtech single-shot lane represents its native workflow;
- that the AI-assisted classifications are correct without human review.

## Remaining human adjudication

1. Record human decisions for the 70-item queue in
   [`evals/review/adjudications/2026-12-09-v2/decisions.json`](../evals/review/adjudications/2026-12-09-v2/decisions.json).
   The first decision is recorded. Start with the five remaining `critical` and
   nine `blocking` findings; the 54 `high` clean-fixture claims must be resolved
   before precision is published.
2. Decide the conditional heading requirement: the structure is verified, but
   whether it is a WCAG 1.3.1 failure needs professional judgment.
3. Confirm that the clean fixture's functional limitations are not counted as
   accessibility false positives.
4. Review the zivtech single-shot framing with the package author before any
   comparative publication.
5. Confirm the results licence with contributors. Do not represent CC BY-SA 4.0
   as agreed before that happens.

## Cross-repository dependencies and verified revisions

No other repository was modified. Revisions were read on 2026-12-09.

| Repository | Revision | Interface used or examined |
|---|---|---|
| `mgifford/accessibility-skills` | `37e2475` at snapshot | This repository |
| `mgifford/ACCESSIBILITY.md` | `02bf32a` (catalogue); `c02b2f3` (fingerprints) | Repair catalogue and `findRepairPatterns`; canonical `a11y/pattern/v1` and `a11y/occurrence/v1` implementation imported by `scripts/fingerprint-planted-defects.mjs` |
| `mgifford/wcag-spine` | `c3d771d` | `data/manifest.json`, `data/master_spine.json`, `data/sources/verification-methods.json`; barrier and verification-method identifiers |
| `mgifford/open-scans` | `bda662d` | `a11y-observation/1`, assessment-document, and review-decisions schemas |
| `mgifford/open-accessibility-workbench` | `245c444` | Repository identified; interface not yet integrated |
| `mgifford/record-a-goose-sighting` | `bbf543c` local checkout; manifest documented at `3f23c97`; existing test pin `fef5019` | `docs/original-goose-issues.json` (19 issues, SHA-256 `d161c9d46e2f74fa9cc469638eeee46a785cf5b73a83b5c696128d81af54f001`), existing goose repair case |
| `mgifford/zivtech/accessibility-skills` | `f3493f7` in `reports/packages.json` | Single-shot critic lane only |

The local `evals/review/wcag22-criteria.json` is a temporary identifier
allowlist for response validation, not a rule mapping. Replace it with a pinned
`wcag-spine` lookup when an offline interface is available.

## Proposed upstream contributions

Do not open or comment on these without the owner's authorization.

1. **`ACCESSIBILITY.md`**: a consumer note or example showing
   `scripts/repair-lookup.mjs` as an integration pattern for evaluation
   harnesses. The catalogue and retrieval code stay upstream.
2. **`wcag-spine`**: a request for a pinned, offline-friendly lookup for
   success-criterion identifiers and verification-method IDs, replacing the
   temporary local allowlist.
3. **`open-scans`**: a consumer note for `a11y-observation/1` references and
   the review-decision vocabulary, if the evaluation uses those artifacts in
   Phase 2.
4. **`zivtech/accessibility-skills`**: the single-shot framing and the
   corrected reassessment for author review, not a claim that its workflow was
   evaluated.

## Next cross-repository integration (defined, not implemented)

The Phase 2 vertical slice is defined in
[`docs/EVALUATION_GAP_ANALYSIS.md`](./EVALUATION_GAP_ANALYSIS.md#next-cross-repository-integration-contract-phase-2-not-implemented).
It uses an existing Open Scans observation, a `wcag-spine` barrier and
verification method, the existing repair lookup, an existing runnable fixture,
and independent before/after checks. It does not add a scanner, resolver, or
catalogue copy.

## Security and reproducibility limits

- The evaluated agent must not see `key.json`, the archived key, the fix patch,
  prior responses, or reassessment records. The pilot used page + task only.
- Repository-aware runs need a restricted checkout and a recorded contamination
  risk. They are not implemented.
- The evidence adapter runs untrusted HTML in Chromium. Treat fixtures as
  untrusted input. Do not run it with provider credentials in the page context.
- The Cloudflare adapter still lacks token-usage, finish-reason, and latency
  capture. No new calls were made in this phase.
- Playwright/Chromium and axe cover a subset. They are not assistive-technology
  testing.
- The reassessment depends on one model, three samples, one fixture pair, and a
  single prompt per condition. It is not reproducible as a statistical result.
- The reassessment summary records a content hash of the key. It does not pin a
  browser version or an axe-core version in the summary. Add those before
  treating a rerun as an exact replication.
- The original 18 responses and scores are unchanged. The reassessment is a new
  directory; it does not overwrite history.

## Deferred work and reasons

| Deferred | Reason |
|---|---|
| Independent human decisions | The queue and validator exist, and one decision is recorded; the remaining 69 require a person. No AI-authored decision may satisfy this. |
| Selector-based planted-defect matching | The upstream issue manifest has no selectors; matching is route + engine rule. Two issues on the same route and rule are ambiguous. |
| Held-out and repository-aware evaluation | Needs workspace isolation and contamination controls. |
| Native zivtech workflow | Requires Claude Code and its toolchain, not a concatenated prompt. |
| Mistral Small four-condition experiment | Needs credentials/budget and a reproducible corrected scorer; not run here. |
| Build-plan, build-code, remediation, preservation, retrieval, authoring, efficiency tracks | Each needs scenario design and track-specific scoring. |
| Resource registry and progressive retrieval | Needs verified interfaces and pinned revisions; Phase 2. |
| Usage/cost sidecar in the Cloudflare adapter | Would change adapter metadata; must preserve stdout response compatibility. |
| System-colour and preference matrix | Must reuse canonical data and distinguish emulation from OS settings. |
| OLN publication | Only reviewed, meaningful learning should be published; no second ingestion pipeline. |
| CC BY-SA 4.0 results licence | Requires contributor agreement; not assumed. |

## Reproduction

```bash
npm ci
npm test
npm run validate:evals
npm run sync:validate
npm run test:rendered
npm run build:reports
npm run test:reports
node tests/test-review-scorer.mjs
node tests/test-review-evidence.mjs
node scripts/reassess-review.mjs
npm run adjudicate:check
npm run test:planted
git diff --check
```

Live model calls remain opt-in and budgeted. Regular CI does not require paid AI
credentials. See `docs/REAL_MODEL_EXECUTION.md` and
`docs/CLOUDFLARE_MODEL_EXECUTION.md`.

## Cleanup performed at wrap-up

- Deleted merged local branches: `eval/review-pilot-results`,
  `feat/review-decide-cli`, `feat/review-evidence-pack`,
  `review/adjudications-batch-1`, `feat/review-adjudication-workflow` and
  `fix/planted-defect-cli-paths`.
- Pruned deleted remote-tracking refs with `git fetch --prune`.
- Left the active `feat/executed-evidence-collaboration` branch and its
  uncommitted factorial work untouched.
- Prepared this documentation change in a separate worktree from `main`; the
  worktree was removed after the push.
- No temporary PR body files, tokens or credentials remain in the repository.

## Lessons

See [`LESSONS_LEARNED.md`](./LESSONS_LEARNED.md) for the durable lessons from
this sequence, including the fingerprint identity rules, the human-review
boundary, the CLI path hazards and the concurrent-branch hazard.

## Decisions worth preserving

- A finding is not a defect declaration. Location, diagnosis, root cause,
  applicability, evidence, impact, repair, and regression risk are separate.
- A correct diagnosis can coexist with a harmful repair.
- A clean axe result is not a clean accessibility result.
- A heading-level jump alone does not establish a WCAG 1.3.1 failure.
- A provider failure is unavailable, not zero quality.
- A findings count is not quality; precision needs adjudication.
- A package's native workflow cannot be evaluated by concatenating its skill
  into one prompt.
- Do not add a second scanner, repair resolver, WCAG mapping database, contrast
  engine, colour-vision simulator, preference observatory, or model harness.
- Canonical knowledge stays upstream; this repository references it.
- AI-assisted preliminary adjudication must never be labelled completed human
  review. `humanReviewed` is computed from decisions with a human author,
  rationale, date and evidence references; AI labels are rejected.
- A review queue is not a result. Precision stays `null` until the whole queue
  is resolved.
- A planted-defect fingerprint identifies the planted occurrence, not an engine
  finding or a human finding. Engines are evaluated by route + rule signals.
- A manual-only planted issue is not a miss. An engine finding outside the
  planted signal set is unplanned, not automatically a false positive.
- The canonical fingerprint profiles are immutable. Do not hand-type or shorten
  the authoritative 64-character values in data files.

## Next owner checklist

1. Review and merge the wrap-up docs PR.
2. Complete the remaining 69 human adjudication decisions above.
3. Run `scripts/evaluate-planted-defects.mjs` against a real Open Scans
   `a11y-observation/1` artifact.
4. Regenerate the planted-defect fingerprint sidecar when the upstream
   `docs/original-goose-issues.json` changes, and add selectors/signals for the
   manual issues when the richer manifest is available.
5. Agree the results licence with contributors.
6. Get zivtech author review on the single-shot framing.
7. Decide whether Phase 2 starts with the dialog-naming repair family.
8. Run the small Mistral experiment only after the scorer and fixtures are
   accepted.
9. Add browser, axe-core, and adapter versions to the reassessment metadata
   before treating a rerun as an exact replication.
