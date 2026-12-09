# Retirement Readiness Review

- **Date:** 2026-12-08 (superseded later the same day — see below)
- **Status:** **Active development. The earlier archive recommendation is
  withdrawn pending a maintainer decision.**
- **Scope:** `mgifford/accessibility-skills` against the canonical
  `mgifford/ACCESSIBILITY.md` default branch

This page preserves the audit trail. It is not an announcement that the
repository is retired, and it does not authorize archiving.

## Superseding review

A later review on 2026-12-08 found that synchronization completion is not the
same as effective agent behaviour. The earlier recommendation was based on
structural checks (`30 synced`, `0 review required`) and had not evaluated
whether agents act on the guidance. It also assumed that skill archives were a
working distribution channel; no `.skill` archives are present on the default
branch, so older download instructions were broken.

The repository therefore continues to be maintained. The technical work in this
cycle added:

- corrected WCAG 2.2 focus mappings in `ACCESSIBILITY-general` and the workflows;
- validated Beyond AA criterion descriptions and explicit limits;
- planner and critic requirements for enhanced accessibility;
- a `beyond-aa` evaluation manifest with implicit-consideration scenarios;
- assertion self-tests (`npm run test:evals`);
- rendered fixtures for an enhanced button, palette contrast, focus geometry, and
  form recovery (`npm run test:rendered`);
- [Evaluating Agent Accessibility](./EVALUATING_AGENT_ACCESSIBILITY.md);
- corrected installation guidance and a documented distribution gap.

No repository, branch, archive, issue, or installation link was deleted,
archived, transferred, or disabled as part of this work.

## Maintainer decision required

The long-term maintenance model is unresolved. The maintainer needs to choose,
and record, one of:

1. **Continue active maintenance.** Assign an owner and a review cadence for
   canonical synchronization, behaviour evaluation, and distribution.
2. **Maintain but freeze features.** Keep the repository available for install
   links and security/correctness fixes, with no new skill development.
3. **Retire after a new readiness review.** That review must include the
   distribution gap, the behaviour-evaluation gap, and a current synchronization
   run. Archiving is a separate, explicit decision; this document does not make
   it.

Until that decision is recorded, treat the repository as active and do not
archive it.

## Historical evidence (2026-12-08, before the superseding review)

### Evidence snapshot

| Item | Observed |
| --- | --- |
| Canonical default branch | `origin/main` at `0248c31` |
| Canonical BEYOND_AA guide commit | `20135f4` — “docs: add beyond-AA defaults and limits to topic guides” |
| Canonical AA/AAA policy commit | `f669de9` — “docs: adopt AA baseline with an explicit AAA stretch goal” |
| Canonical assessment/reporting commit | `c731096` — “docs: extend assessment, reporting and CI to enhanced accessibility” |
| Skills default branch at review | `origin/main` at `0701906` — PR #30 |
| Branch cleanup | `docs/then-unmerged`, `docs/retirement-review`, and `docs/beyond-aa-sync` deleted; review worktree removed |
| Skills remote branches | `main` only at review |
| Open skills pull requests or issues | None at review |
| Stale sync report | Issue #29 closed as resolved |
| Skills working tree | `main` clean at `0701906` |
| CI on `main` | `0701906` succeeded |

### Synchronization result

`npm run sync:validate` against canonical `0248c31` reports:

- **30 synced**
- **0 review required**
- **1 not applicable** (`cli-audit`)
- **1 external** (`upstream-first`)

The shared vocabulary check reports **3 synced, 0 review required**.
`npm test` passes, `npm run validate:evals` validates 28 manifests, and the
latest `main` CI run succeeded.

### Review results

#### Reviewed and updated

Sixteen topic skills received a concise pointer to the canonical Beyond AA
guidance, and their `SYNC.md` records were advanced:

`anchor-links`, `audio-video`, `axe-rules`, `behavioral-a11y`, `bug-reporting`,
`ci-cd`, `color-contrast`, `content-design`, `forms`, `keyboard`,
`light-dark-mode`, `manual-testing`, `navigation`, `plain-language`,
`touch-pointer`, `user-personalization`.

`ACCESSIBILITY-general` was reviewed and updated for the AA baseline, AAA stretch
policy, enhanced defaults, severity mapping, and current sync workflow. The
optional `beyond-aa` skill was added with all 31 WCAG 2.2 Level AAA criteria
grouped into preferred defaults, contextual decisions, and specialist
investments.

#### Resolved shared vocabulary

`examples/ACCESSIBILITY_FINDING_TRACKING.md` was reviewed. `bug-reporting` was
updated for the regression guidance; the other listed consumers were reviewed
and did not need a vocabulary change. `VOCABULARY_SYNC.md` records the decision
and the new commit.

#### Remaining review

None. Every skill records a current review decision.

## Distribution and evaluation gaps

Two gaps blocked the earlier "archive-ready" conclusion.

**Distribution.** No `skills/*.skill` archives exist on the default branch, and
none appear in the repository history. The README previously instructed users to
download them. Installation through `npx skills add` works; local packaging works;
prebuilt archives are not a current distribution channel. Do not describe the
archives as current without rebuilding and publishing them through an authorized
release.

**Behaviour evaluation.** `scripts/run-evals.mjs` checks stored response files
against deterministic substring assertions. It does not invoke a model. The
repository now has deterministic fixtures, assertion self-tests, and one
rendered component test. It does **not** yet have a recorded agent comparison,
manual assistive-technology results, or research with disabled people. See
[Evaluating Agent Accessibility](./EVALUATING_AGENT_ACCESSIBILITY.md).

## Decision

**Do not archive.** Continue maintenance, keep the synchronization records and
installation links, and record the maintainer's choice from the options above.
The prior "archive after this PR merges" instruction is withdrawn.
