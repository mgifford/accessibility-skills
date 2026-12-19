# External method review: reproducibility, evidence and review

**Snapshot date:** 2026-12-09 (America/Toronto). This is a dated review of
external repositories and this repository's state at that date. Revisions and
availability must be re-checked before reuse.

## 1. Purpose and boundary

This review asks what `accessibility-skills` can learn from complementary work by
Dan Goodwin without duplicating it, copying private material, or replacing
guidance owned elsewhere.

Three sources were examined:

| Source | Revision | Access | Licence |
|---|---|---|---|
| [dcgoodwin2112/research-archive-template](https://github.com/dcgoodwin2112/research-archive-template) | `540083ad27bf6714876650100b4e146f596f823e` | Public | MIT |
| [dcgoodwin2112/mcp-dojo](https://github.com/dcgoodwin2112/mcp-dojo) | `595d0c88f77e027da1ca1b53734164c775d72189` | Public | No licence file and no `license` field; reference only |
| A private CivicActions methodology repository (details withheld) | Local review recorded outside public Git history | Access established by the maintainer; the basis is not described here | Private; no publication permission established |

The private repository is summarised only in the unpublished
`dan-goodwin-accessibility-collaboration.md`. This document does not quote its
prompts, reviewer instructions, code, internal documentation, evaluation records
or commit identifiers beyond a general statement that it was reviewed. Its
contents must not be copied into a public issue, pull request, OLN record or
skill. The access basis and the repository's internal approval path are not
published.

This review also treats the following as related infrastructure, not as sources
to absorb:

- [`mgifford/ACCESSIBILITY.md`](https://github.com/mgifford/ACCESSIBILITY.md) —
  canonical accessibility guidance, preferences, and repair patterns.
- [`mgifford/open-scans`](https://github.com/mgifford/open-scans) — automated
  observations and assessment evidence.
- [`mgifford/drupal-core-lab`](https://github.com/mgifford/drupal-core-lab) —
  reproducible Drupal comparisons.
- [`mgifford/wcag-spine`](https://github.com/mgifford/wcag-spine) — structured
  requirements and mappings.
- [`mgifford/oln`](https://github.com/mgifford/oln) — reviewed public learning
  records.
- [`dcgoodwin2112/mcp-dojo`](https://github.com/dcgoodwin2112/mcp-dojo) —
  external MCP interaction inspection and replay.

### Public sources at the reviewed revisions

- Research Archive Template: `METHOD.md` ("Verification levels", "Key points",
  "Reports and the report check"), `tools/check_records.py`,
  `tools/check_reports.py`, `README.md` ("Design decisions"), `LICENSE`.
- MCP Dojo: `README.md`, `AGENTS.md`, `src/lib/events.ts`,
  `src/lib/store.ts`, `src/lib/replay.ts`. No `LICENSE` file was present at the
  reviewed revision, and `package.json` had no `license` field.

## 2. What the public work actually does

### Research Archive Template

The template is a long-running research archive maintained by people and agents.
Its method is more specific than "cite sources":

- A source record has a verification level. `verified` means the saved copy was
  read and the record matches it. It does not mean the source is correct.
  `secondary`, `snippet` and `unreviewed` cannot support a fact on their own.
- A source summary is separate from a key point. A key point carries an exact
  quotation checked against the saved copy on every run. The point is the
  reader's statement; the quotation is the evidence.
- A different reader must check a point. An agent cannot check its own point,
  including under a second name. A checker may `return` a point whose wording
  claims more than the quotation supports; the extractor rewords it.
- Checked points can become facts. A fact records its source, point, check,
  caveats, and recheck date. Figures computed from data are recorded as queries
  that are re-run, with an independent query for the check.
- A later capture can make a point stale. Stale points and facts remain visible
  with warnings, rather than being silently deleted.
- Conflicts and open questions are records, not prose loose ends.
- Reports may not introduce a number or a four-word quotation that is absent
  from the facts they cite; `check_reports.py` enforces this.

This is a provenance and revalidation discipline. It is not a claim that a
source is true, and it is not a substitute for subject expertise.

### MCP Dojo

MCP Dojo is a teaching and diagnostic client for the Model Context Protocol. Its
useful properties are:

- an append-only event log is the single source of truth;
- live and replay share one renderer;
- the exact context sent to the next model call is inspectable, including a
  context-growth meter;
- failure channels are labelled (in-band tool result, JSON-RPC error, transport
  failure);
- recordings are redacted at write time, and a saved log can be replayed.

For accessibility evaluation, this is a diagnostic view of tool discovery,
selection, arguments, returned evidence, context growth and agent responses to
incomplete results. It is not an accessibility test oracle, and it is not
required for ordinary evaluation.

## 3. Capability comparison

The comparison starts from what this repository already has. A difference in
terminology is not treated as a missing capability.

| Capability | Existing evidence in this repository | Assessment | Decision |
|---|---|---|---|
| Canonical guidance ownership | `docs/OPERATING_MODEL.md`; `ACCESSIBILITY.md` owns guidance; `SYNC.md` records reviewed revisions | Retain | Do not restate WCAG or repair guidance here |
| Skill validation and synchronization | `validate:evals`, `sync:validate`, `test:guidance` | Retain | No new validator for the same metadata |
| Stored-response regression checks | `evals/*/evals.json`, `run-evals.mjs` | Retain | Keep these labelled as wording checks, not agent evaluations |
| Controlled agent comparison | `scripts/compare-evals.mjs` with conditions A–E, stub tests | Strengthen | Add a separate 2×2 experiment; do not overwrite A–E |
| Rendered browser evidence | Playwright fixtures and `review-evidence.mjs` | Strengthen | Add a defect that is reproduced and reverse-mutated |
| Review finding scoring | `evals/review/`, `review-scoring.mjs`, adjudication queue | Retain | Do not replace finding-level scoring with one aggregate score |
| Evidence vocabulary | Response `type`, `evidence`, `confidence`; claim evidence adapter | Strengthen | Add explicit observation and remediation levels with required evidence |
| Test-sensitivity evidence | Planted-defect fingerprints and `evaluate-planted-defects.mjs` | Strengthen | Add a reverse-mutation check: the regression test must fail when the defect returns |
| Accessibility invariants | Repository invariants test; WCAG guidance in skills | Add | Add an illustrative, per-scenario invariant catalogue; keep WCAG authoritative upstream |
| Baseline reproduction | `goose-repair` baseline and repair checks; review fixtures | Strengthen | Require a recorded start revision, environment and failing observation before a repair claim |
| Independent review | `ai-workflows/critic`, review evidence packs | Strengthen | Support four review roles in the existing critic workflow; do not create four skills |
| Claim ledger | Review response findings; evidence packs | Add lightly | Add an evaluation-record schema that links claims to evidence and limitations |
| Research revalidation | No general archive, correctly | Add only where evaluation records need it | Record applicability and revision; do not build a second archive; use OLN for reviewed learning |
| MCP inspection | None, correctly | External | Use MCP Dojo; do not reproduce its event log, replay or context meter |
| Drupal environment management | `drupal-core-lab` integration is referenced, not embedded | External | Use the lab; do not add environment management |
| Automated scanning | Open Scans integration is referenced, not embedded | External | Reference producer evidence; do not turn a scan into a human finding |

## 4. What was deliberately not adopted

- A universal evidence schema spanning all repositories. The repositories have
  different producers and existing contracts; a shared schema would become a
  fourth source of truth. Records reference producer evidence instead.
- A general research archive inside `accessibility-skills`. OLN owns reviewed
  knowledge publication; this repository owns agent guidance and evaluation.
- A second scanner, remediation library, preference laboratory, or contrast
  engine. Those capabilities have owners.
- Four new reviewer skills. The existing critic workflow can carry role-scoped
  briefs with less duplication.
- A single opaque accessibility or agent-quality score. Measurements stay
  separate, with counts, denominators and limitations.
- Copying private prompts, reviewer instructions, templates or records. Only
  the concepts of pinned evidence, reverse mutation, claim ledgers and
  independent cold reading informed this repository; the implementation here is
  independently written.

## 5. Attribution and licensing decisions

| Item | Decision |
|---|---|
| Research Archive Template | Methodological influence acknowledged. MIT permits reuse; no source code was copied in this phase. If code is adapted later, keep the MIT copyright and permission notice, and record the upstream revision and file. |
| MCP Dojo | Referenced as an external diagnostic. No licence file or package licence was found, so no code, fixture or recording is reused. A sanitized recording may be offered upstream only after Mike approves and Dan confirms the contribution route. |
| Private CivicActions repository | Reviewed with authorized access. Not republished. No code, prompt, reviewer instruction, template or evaluation record is copied. Any upstream contribution requires Mike's approval and Dan's confirmation; copyright and licence notices must be checked first. |
| This repository's changes | Independently written under AGPL-3.0. No Git co-author trailer is added for Dan because he did not author these changes. |
| Public attribution | Dan Goodwin and the named public repositories are credited for methodological influence. No statement implies that Dan reviewed, approved or agreed to these changes. |

The repository's existing convention is to record provenance in the relevant
document rather than add a separate contributors file. This document is the
provenance record for this phase; the private discussion document carries the
detailed private comparison.

## 6. What this review changes

The concrete changes are recorded in:

- [`docs/EVIDENCE_LEVELS.md`](./EVIDENCE_LEVELS.md) — observation and
  remediation levels, and the evidence each claim requires.
- [`docs/ACCESSIBILITY_INVARIANTS.md`](./ACCESSIBILITY_INVARIANTS.md) — an
  illustrative invariant catalogue and selection rules.
- [`docs/MUTATION_EVALUATION.md`](./MUTATION_EVALUATION.md) — the executed
  dialog focus-restoration evaluation.
- [`docs/FACTORIAL_EXPERIMENT.md`](./FACTORIAL_EXPERIMENT.md) — the separate
  accessibility-guidance × executed-evidence experiment.

Each is additive. Existing conditions, historical results and canonical
guidance remain in place.

## 7. Limits

- The private review is not reproducible by a public reader. That is a
  deliberate privacy boundary, not a claim of independent verification.
- The public research method was read, not executed end to end. No Research
  Archive Template tool was run against this repository's evidence.
- MCP Dojo was reviewed from its documentation and source layout, not run
  against an accessibility MCP server in this phase.
- No agreement with Dan or CivicActions about publication, contribution or
  integration exists at this date.
