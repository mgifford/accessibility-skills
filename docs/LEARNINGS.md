# Project Learnings

A short record of what maintaining this repository taught us. It is not a
standard and not a statement that any skill is validated.

## Skills are distillations, not mirrors

The most durable design decision is that a skill carries only the instructions
an agent needs for a task. It does not reproduce the canonical guide's
reasoning, examples, or references. A shorter skill is not automatically stale,
and a large diff is not automatically drift.

The useful question is: **did the canonical change alter the agent's required
behaviour?** If not, record `no-update-needed`; if it did, make a minimal edit.

## Review decisions need to be explicit

The four outcomes that worked were:

- update the skill;
- no update needed;
- intentional divergence;
- deferred review.

A recorded commit is an acknowledgement that a source revision was reviewed.
It is not proof that the skill was regenerated or tested. Deferred reviews must
not advance the synchronization state. Intentional divergence should remain
visible as its own status, not be folded into "synced".

## One engine, local-first

The reliable workflow was:

```bash
npm run sync:status
npm run sync:diff -- --skill keyboard
npm run sync:review -- --skill keyboard --decision no-update --note "..."
npm run sync:validate
npm run sync:report -- --output sync-report.md
```

It works without a monorepo, GitHub API, paid AI service, or network when the
checkouts and commits are available. Repository discovery, Git-root validation,
and full history matter. A shallow checkout or a guessed upstream path produces
misleading results.

## Metadata is not certification

`SYNC.md` and `VOCABULARY_SYNC.md` are maintenance records. Passing the sync
engine means the records are internally consistent; it does not mean the skill
is accurate, complete, or tested. Evaluations are guardrails, not proof of
agent behaviour. Manual and assistive-technology testing remain separate.

## Shared vocabulary is the hidden dependency

Some changes affect several skills without being any one skill's canonical
source. Finding terminology, lifecycle states, schemas, and fingerprints are the
obvious examples. A vocabulary change must be reviewed across every listed
consumer, and directory checks should ignore dependency lockfiles so package
maintenance does not create false review work.

## Coordination and cleanup

- Keep the two repositories independent.
- Record a canonical commit that will remain reachable after merge; prefer a
  merge commit, or update the record after a squash.
- Do not open duplicate issues in both repositories. One repository owns the
  actionable issue.
- Keep the root for installation, policy, and skills; put architecture,
  operating-model, and workflow documentation in `docs/`.
- Delete merged branches. A long-lived branch list hides the real work and makes
  retirement harder.

## Cross-repository retirement

Retirement is a two-repository operation. The canonical guidance in
`mgifford/ACCESSIBILITY.md` remains the source of truth; this repository is a
derived distribution of skills and can be archived once its records are
verified. Do not build a replacement synchronization system for retirement.
Keep `scripts/sync.mjs`, `scripts/sync-check.sh`, and the per-skill `SYNC.md`
records as the audit trail.

Retirement readiness is evidence, not an announcement:

- Compare against the canonical **default branch**. A canonical checkout
  sitting on an unmerged feature branch is not the canonical state. The
  2026-12-08 review first measured a checkout on `docs/follow-ups`; after the
  BEYOND_AA work merged to canonical `main` (`0248c31`, topic-guide commit
  `20135f4`), the same check reported 12 synced, 17 review required,
  1 not applicable, and 1 external. After the follow-up reviews in PR #27 and
  PR #28, `npm run sync:validate` against `0248c31` reports 30 synced,
  0 review required, 1 not applicable, and 1 external. The earlier “29 synced”
  and “12/17” measurements are historical and must not be reused as retirement
  evidence.
- The BEYOND_AA changes are substantive preferred-practice additions, not
  editorial churn. Each affected skill needs a real review decision. Clearing
  the report by advancing `last_synced_commit` would make the records less
  truthful, not more.
- The follow-up review updated 16 topic skills, `ACCESSIBILITY-general`, and the
  optional `beyond-aa` skill, and resolved the shared-vocabulary review. Issue
  #29 was closed when the final sync passed. No skill review or local
  branch/worktree cleanup remains; the final documentation wrap-up PR is the
  last step before archive. “Nearly ready” was not ready, and “ready” still
  requires a current run rather than a past snapshot.
- Confirm every recorded `last_synced_commit` exists in canonical history and
  is reachable from the canonical default branch. A short SHA is acceptable
  only when it resolves unambiguously.
- Require a clean skills tree, no open pull requests, and only the `main`
  branch before archiving.
- Keep `VOCABULARY_SYNC.md` and `sync.config.example.yaml` at the repository
  root; the tooling resolves them there.

Do not advance `SYNC.md` metadata merely because a newer canonical commit
exists. A recorded revision is a reviewed revision, and retirement does not
make stale review records true. Archive rather than delete: external install
links, the per-skill source records, and the `docs/` operating model remain
useful after active maintenance stops.

## Final wrap-up lessons

The retirement pass added lessons that outlast the repository.

### Measure the default branch, not whatever is checked out

The sync engine compares against the canonical checkout's current `HEAD`. A
developer branch carrying the BEYOND_AA work produced 17 review items; canonical
`main` produced 0. Record the branch and commit with every result. A clean run
against a feature branch says nothing about `main`.

### Treat status documents as code

`docs/RETIREMENT_READINESS.md` merged with a 28-synced, 1-review status. PR #28
cleared that blocker within hours, leaving the merged record wrong. Status
documents must name the date and revision they describe, and the merge that
changes the state should update them.

### Verify recorded revisions; do not advance them

Every `last_synced_commit` resolved and was reachable from canonical `main`; no
metadata needed to move. The count changed from 29 to 30 because a skill was
added, not because the canonical source changed. Re-run the check instead of
editing `SYNC.md` to make a number match.

### Map vocabularies instead of bulk-renaming them

Canonical findings use `critical`/`high`/`medium`/`low`; 29 topic skills use
Critical/Serious/Moderate/Minor. A 386-occurrence rename would have changed
natural-language prose as well as labels. An explicit mapping plus a corrected
`manual-testing` bug template resolved the contradiction in a reviewable diff.

### Clean branches only after merge and idle confirmation

Merged branches and a separate review worktree were removed only after their
commits were ancestors of `main`, the worktree was clean, and no process
referenced it. “Merged” is necessary but not sufficient: the worktree may belong
to another agent.

### Structural green is not accessibility proof

30 synced and 0 review required prove that the records agree with the recorded
canonical revisions. They do not prove the guidance is correct, complete, or
tested with assistive technology. Keep that distinction in the archive notice.

## What to preserve if this work is retired

- `skills/*/SYNC.md` as the source-to-skill record.
- `VOCABULARY_SYNC.md` as the shared-dependency map.
- `scripts/sync-check.sh` and `scripts/sync.mjs` as the deterministic checks.
- The rule that no skill is rewritten automatically and no metadata advances
  without a review decision.
- The distinction between structural validation and accessibility evaluation.
