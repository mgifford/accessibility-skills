# Retirement Readiness Review

- **Date:** 2026-12-08
- **Status:** **Not ready to archive**
- **Scope:** `mgifford/accessibility-skills` against the canonical
  `mgifford/ACCESSIBILITY.md` default branch

This is a review record, not an announcement that the repository is retired.

## Evidence

| Item | Observed |
| --- | --- |
| Canonical default branch | `origin/main` at `0248c31` |
| Canonical BEYOND_AA guide commit | `20135f4` — “docs: add beyond-AA defaults and limits to topic guides” |
| Canonical AA/AAA policy commit | `f669de9` — “docs: adopt AA baseline with an explicit AAA stretch goal” |
| Canonical assessment/reporting commit | `c731096` — “docs: extend assessment, reporting and CI to enhanced accessibility” |
| Skills default branch | `origin/main` at `ad6a3c6` |
| Skills remote branches | `main` only at review time |
| Open skills pull requests | None |
| Skills working tree | The isolated review worktree is clean at `origin/main`. The primary checkout has uncommitted `skills/ACCESSIBILITY-general/SKILL.md` changes from a separate agent; this review did not touch them. |

## Synchronization result

`npm run sync:status` against canonical `main` reported:

- **12 synced**
- **17 review required**
- **1 not applicable** (`cli-audit`)
- **1 external** (`upstream-first`)

Shared vocabulary review is also required for
`examples/ACCESSIBILITY_FINDING_TRACKING.md`.

This is not retirement-ready. The earlier “29 synced” result was measured
against the canonical state before the BEYOND_AA work merged. That result is now
stale and must not be reused as evidence.

## Skills requiring review

### BEYOND_AA topic-guide commit `20135f4`

- `anchor-links`
- `audio-video`
- `color-contrast`
- `content-design`
- `forms`
- `keyboard`
- `light-dark-mode`
- `navigation`
- `plain-language`
- `touch-pointer`
- `user-personalization`

### AA/AAA assessment and reporting commit `c731096`

- `axe-rules`
- `behavioral-a11y`
- `bug-reporting`
- `ci-cd`
- `manual-testing`

### AA/AAA policy commit `f669de9`

- `ACCESSIBILITY-general` (`AGENTS.md`)

### Shared vocabulary

- `examples/ACCESSIBILITY_FINDING_TRACKING.md` — review every consumer listed in
  `VOCABULARY_SYNC.md`.

The BEYOND_AA changes add substantive preferred-practice sections, not
editorial churn. Each affected skill needs a real decision: update, no update
needed, intentional divergence, or defer. Do not advance `last_synced_commit`
just to clear the report.

## Blocking conditions

1. **17 skill reviews and one vocabulary review are unresolved.**
2. **Another agent’s uncommitted BEYOND_AA skill work is present** in the
   primary checkout. Do not archive, reset, or clean that worktree until it is
   committed or explicitly abandoned by its owner.
3. The merged local branch `docs/then-unmerged` still exists in the primary
   checkout even though its remote branch is gone. Delete it only after
   confirming it is merged and no one is using it.
4. Retirement cannot be based on a stale “29 synced” result. Re-run
   `npm run sync:status` against canonical `origin/main` immediately before any
   archive decision.

## Minimum wrap-up sequence

1. Finish or hand off the uncommitted BEYOND_AA skill work.
2. Review each of the 17 skills against the exact canonical diff. Prefer the
   smallest accurate update; if no change is needed, record
   `no-update-needed`; if the difference is deliberate, record
   `intentional-divergence`; if unresolved, record `defer`.
3. Review every consumer of `ACCESSIBILITY_FINDING_TRACKING.md` and update
   `VOCABULARY_SYNC.md` only after the review.
4. Run `npm run sync:validate` and `npm test`; both must pass.
5. Confirm the skills tree is clean, only `main` remains, no pull requests are
   open, and every recorded canonical commit is reachable from canonical
   `origin/main`.
6. Update the final status in this file and in `docs/LEARNINGS.md`.
7. Archive the repository rather than deleting it. Keep the skills, `SYNC.md`
   records, `VOCABULARY_SYNC.md`, and `docs/` for external install links and
   audit history.

## Decision

**Do not archive yet.** The repository is structurally clean, but its skill
records have not been reviewed against the current canonical guidance. The
correct next step is review, not metadata advancement.
