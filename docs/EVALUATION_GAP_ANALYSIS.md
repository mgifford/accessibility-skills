# Evaluation gap analysis

**Snapshot date:** 2026-12-09. This describes repository state at that date, not a
timeless plan. Re-verify revisions before relying on them.

## 1. Functionality that already exists

| Area | What exists | Evidence |
|---|---|---|
| Skills and synchronization | 32 topic skills, planner/critic workflows, preference-aware guidance, `sync:validate` | `skills/`, `scripts/sync.mjs` |
| Stored-response evaluation | Manifest assertions over hand-authored reference responses | `evals/*/evals.json`, `scripts/run-evals.mjs` |
| Rendered evaluation | Confirmation page, chart, focus geometry, form recovery, goose repair | `tests/test-page-evals.mjs`, `tests/test-goose-repair.mjs` |
| Comparison harness | A–E conditions, prompt hashes, run records, stub-agent tests | `scripts/compare-evals.mjs` |
| Model adapters | DSH headless and Cloudflare Workers AI | `scripts/dsh-agent.sh`, `scripts/cloudflare-agent.mjs` |
| Review fixtures and key | Clean reference, defective fixture, authoritative key v2 | `evals/review/` |
| Review scoring | Finding-level dimensions, response validation, claim evidence | `scripts/score-review.mjs`, `scripts/lib/` |
| Pilot corpus | 18 raw responses and original v1 scores, preserved | `evals/review/results/cloudflare-2026-12-09/` |
| Versioned reassessment | 18 per-response records and summary, original scores untouched | `.../reassessments/2026-12-09-v2/` |
| Human adjudication workflow | 70-item queue, decision validator, generated status, priority tiers, AI-author rejection | `evals/review/ADJUDICATION.md`, `scripts/adjudicate-review.mjs` |
| Planted-defect fingerprints | Canonical `a11y/pattern/v1` and `a11y/occurrence/v1` fingerprints for the upstream 19 Record a Goose Sighting issues, plus caught/missed/unplanned engine classification | `evals/labs/record-a-goose-sighting/`, `scripts/fingerprint-planted-defects.mjs`, `scripts/evaluate-planted-defects.mjs` |
| Deterministic claim evidence | Chromium accessibility tree, selector resolution, heading order, target size, focus style, skip-link activation, axe contrast | `scripts/lib/review-evidence.mjs` |
| Static dashboard | Generated from structured report data, no client JavaScript | `scripts/build-reports.mjs`, `reports/site/` |
| CI | Deterministic checks and rendered checks | `.github/workflows/ci.yml` |
| Repair lookup | Imports the canonical catalogue and `findRepairPatterns`; no copy | `scripts/repair-lookup.mjs` |

### Added after the snapshot (2026-12-09, later phase)

| Area | What exists | Evidence |
|---|---|---|
| Evidence-level vocabulary | Observation and remediation levels, required evidence, evaluation-record schema and validator | `docs/EVIDENCE_LEVELS.md`, `scripts/lib/evidence-levels.mjs`, `evals/evidence-record.schema.json` |
| Accessibility invariants | Twelve illustrative invariants with scenario tags and verification methods | `docs/ACCESSIBILITY_INVARIANTS.md`, `evals/invariants.json` |
| Reverse-mutation evaluation | Dialog focus fixture with three mutations, corrected and reverse-mutated conditions, executed report | `docs/MUTATION_EVALUATION.md`, `evals/results/dialog-mutation-2026-12-09/` |
| Factorial experiment harness | Separate 2×2 conditions A–D, prompt hashes, repeats, resource fields, deterministic tests | `docs/FACTORIAL_EXPERIMENT.md`, `scripts/compare-evals.mjs` |
| Review evidence level | Review prompt accepts `evidence.level`; parser warns on overclaim | `evals/review/prompt.md`, `tests/test-review-evidence-levels.mjs` |

## 2. Functionality requiring correction

| Problem | Correction in this phase | Remaining |
|---|---|---|
| V1 scorer searched all fields for keywords and ignored `alsoAccept` | Replaced by finding-level scoring in `scripts/lib/review-scoring.mjs`; v1 key archived | Human review of classifications |
| `defective-ours-2` received credit for `biscuit` in its repair | Repair is now `harmful`, risk `high`, no repair credit; regression test | — |
| Correct diagnoses with different wording received no credit | Concept groups and root-cause separation; equivalent-wording test | New phrasings can still be missed; send to adjudication |
| Duplicate findings could inflate detection | Findings deduplicated by family and occurrence | — |
| Clean fixture was described as if it were fully accessible | README, key, and report now list functional limitations | Add a third, ambiguous fixture |
| Heading jump was treated as a WCAG 1.3.1 defect | Requirement recorded as conditional; professional judgment required | Human decision on the intended hierarchy |
| Provider failure could look like zero quality | Explicit `provider-failure` / unavailable status | Adapters still need run metadata |
| Handover said PR #55 was unmerged | PR #55 merged as `e778589` on 2026-12-09T13:29:29Z | — |
| Cross-package report said no model run existed | 18-call pilot and corrected reassessment recorded | — |
| Dashboard repeated the uncorrected pilot conclusion | Review section now reports original and revised readings separately | Filters and richer evidence views |
| Response contract did not distinguish source, rendered, suspected, and enhancement claims | Prompt and validation support `type`, `evidence`, `confidence` | Next experiment must require the v2 profile |

## 3. Functionality that can be reused from another repository

No external repository was modified. Revisions were read on 2026-12-09.

| Capability | Owner | Verified interface | Use |
|---|---|---|---|
| Canonical repair catalogue and retrieval | `mgifford/ACCESSIBILITY.md` at `02bf32a` | `examples/repair-catalogue/generated/repair-patterns/catalogue.json`, `examples/repair-catalogue/lib/retrieve.mjs`; already imported by `scripts/repair-lookup.mjs` | Repair options and applicability |
| WCAG/ACT/engine/ARRM/barrier relationships | `mgifford/wcag-spine` at `c3d771d` | `data/master_spine.json`, `data/manifest.json`, `data/sources/verification-methods.json`; entity ids such as `barrier:dialog-unnamed`, `method:contrast-measurement` | Deterministic identifiers and verification methods |
| Multi-engine observations, correlation, review decisions | `mgifford/open-scans` at `bda662d` | `scanner/schemas/a11y-observation.schema.json` (`a11y-observation/1`), `a11y-assessment-document.schema.json`, `a11y-review-decisions.schema.json` | Evidence, adjudication vocabulary, provenance |
| Remediation blueprints and component findings reduction | `mgifford/open-accessibility-workbench` at `245c444` | Repository interfaces; not yet inspected in detail | Later repair-selection track |
| Known barriers, user journeys, scanner blind spots | `mgifford/record-a-goose-sighting` at `93cc511`; existing test pin `fef5019` | Existing `evals/goose-repair/` case | Repair and preservation cases |
| Design system and component identification | `mgifford/design-system-scan` | Not yet verified | Framework/design-system context |
| Component ownership and role attribution | `mgifford/TraceA11y` | Not yet verified | Ownership decisions |
| Native platform alternatives and progressive enhancement | `mgifford/open-site-review` | Not yet verified | Build and suitability evidence |
| Release-specific upstream evidence | `mgifford/openacr-release-evidence` | Not yet verified | Upstream contribution evidence |
| Preference, contrast, SVG, and system-colour expertise | `contrast-plus`, `apca-wcag2`, `a11y-svg`, `a11y-mermaid-studio`, `accessible-inline-svg`, `UIO Bookmarklet` | Not yet verified | Later preference/colour work |
| Reviewed learning records | `mgifford/oln` | Existing MCP and static records | Selective publication |

The local `evals/review/wcag22-criteria.json` is a temporary identifier allowlist
for response validation. It is **not** a rule-to-criterion mapping and should be
replaced by a pinned `wcag-spine` lookup when an offline interface is available.

## 4. Functionality genuinely missing

1. An ambiguous fixture and scoring expectations for explicit uncertainty.
2. Held-out scenarios and a contamination check for repository-aware runs.
3. Build-plan, build-code, remediation, accessibility-preservation, retrieval,
   authoring, and efficiency tracks with track-specific scoring.
4. A resource registry with pinned revision, content hash, retrieval date,
   licence, execution requirements, and maturity. `reports/packages.json` is a
   package inventory, not a resource registry.
5. Progressive retrieval and measurements for discovery, retrieval,
   applicability, interpretation, implementation, verification, and efficiency.
   Selector-based matching for planted defects is also missing: the upstream
   issue manifest has no selectors, so two issues on the same route and engine
   rule are ambiguous.
6. Explicit resource-configuration records for new experiments. The A–E
   identifiers are preserved but do not describe skills, scan evidence, browser
   tools, or repair-catalogue access.
7. Usage and cost capture. The Cloudflare adapter does not record token usage,
   finish reason, latency, or a metadata sidecar.
8. Change-driven evaluation selection and dependency relationships between
   cases and external resources.
9. A preference state matrix with emulated versus OS-level labelling, and the
   canonical system-colour source.
10. Assistive-technology evaluation and research with disabled people.
11. An OLN export/reference interface. No second ingestion pipeline should be
    built.
12. Independent human decisions. The 70-item queue and validator exist, but
    0/70 findings are reviewed; precision remains `null`. A native zivtech
    workflow run is also still missing.
13. The proposed factorial experiment comparing control, skills,
    executed-evidence workflow, and the combination. The harness now exists and
    is deterministically tested; a live run remains outstanding.

## 5. Functionality that should remain outside this repository

- Accessibility scanning engines, correlation, and remediation grouping:
  `open-scans`.
- WCAG, ACT, engine, ARRM, and barrier mappings: `wcag-spine`.
- The canonical repair catalogue and its retrieval logic: `ACCESSIBILITY.md`.
- Contrast calculations, APCA, colour-vision simulation, and system-colour
  observations: `contrast-plus`, `apca-wcag2`, and the canonical preference data.
- SVG, diagram, and design-system implementation: the owning specialist
  repositories.
- Reviewed knowledge publication: `oln`.
- Model-provider SDKs, hosted orchestration, vector databases, and mandatory MCP
  services.
- Copies of external fixtures or scan output. Reference a pinned revision and a
  hash instead.
- External package source, private prompts, or unlicensed material.
- A WCAG conformance claim or an assistive-technology claim derived from
  Playwright or axe.

## Next cross-repository integration contract (Phase 2, not implemented)

Use the existing interfaces above; do not add a resolver or a second scanner.

1. **Select evidence.** Take one Open Scans `a11y-observation/1` artifact at a
   pinned revision and select one observation with a resolved target. Reference
   the artifact; do not copy it into this repository.
2. **Map the barrier.** Resolve the observation to a `wcag-spine` entity such as
   `barrier:dialog-unnamed` and a `verification-method` such as
   `method:screen-reader-assessment` or `method:keyboard-only`. Record the
   `wcag-spine` revision and the entity's verification status.
3. **Retrieve the repair.** Call the existing
   `node scripts/repair-lookup.mjs --canonical <checkout> --barrier <id>
   --framework <installed> --json`. Record the catalogue version, the selected
   repair option, its rank, and its applicability.
4. **Run the fixture.** Use an existing runnable case, for example the pinned
   `record-a-goose-sighting` repair case or an `open-accessibility-workbench`
   component blueprint. Do not duplicate the application.
5. **Verify before and after.** Reuse `tests/test-goose-repair.mjs` and
   `scripts/lib/review-evidence.mjs` for the target defect, then run the
   unrelated-structure checks. A passing automated check is not conformance.
6. **Record.** Store the observation reference, revisions, hashes, retrieval
   date, licence, selected repair, verification outcome, and what remains
   unverified. Human adjudication stays explicit.

This contract is designed to expose a real difference between AI-only
recommendations and deterministic evidence plus canonical repair guidance. It
should not be claimed as implemented until a runnable case produces independent
before/after evidence.
