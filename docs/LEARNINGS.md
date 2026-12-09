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

## Synchronization is not evidence of behaviour

`30 synced, 0 review required` proves that the records agree with the recorded
canonical revisions. It does not prove that an agent follows the guidance, and it
must not be used as an archive or effectiveness argument.

The earlier retirement review treated a green sync result as sufficient evidence.
It was withdrawn: the repository had no agent comparison, no assertion
self-tests, and no rendered component test, and its documented `.skill` download
channel did not exist. Add behaviour evaluation before making any claim about
effectiveness. See [Evaluating Agent Accessibility](./EVALUATING_AGENT_ACCESSIBILITY.md).

## Upstream corrections and data-quality findings

These were found while validating the skills. None was silently copied into a
requirement.

- **ARRM level labels.** `NAV-032` labels SC 3.2.6 Consistent Help as AAA, but
  WCAG 2.2 makes 3.2.6 Level A. Treat an ARRM level as a hint, then verify the
  criterion against WCAG 2.2.
- **Removed criterion.** ARRM still contains SC 4.1.1 tasks such as `SEM-026`.
  WCAG 2.2 removed 4.1.1, so do not cite it as a current requirement. A duplicate
  `id` is still a defect when it breaks ARIA references or fragment targets.
- **Real versus invented task IDs.** The critic workflow called `IMG-001` a
  placeholder; it is a real ARRM task. The corrected example uses `MY-TASK-001`
  and names `NAV-099` as the invented ID. Verify every ID in
  `data/arrm/arrm-all-tasks.csv`.
- **Canonical contribution guide mislabels focus criteria.**
  `contributions/keyboard-accessibility.instructions.md` calls 2.4.11 "Focus
  Appearance (Minimum)" and gives the 2 CSS pixel / 3:1 formula. That formula
  belongs to 2.4.13 Focus Appearance (AAA); 2.4.11 is Focus Not Obscured
  (Minimum) (AA). The derivative skills were corrected and their sync decisions
  recorded. The canonical file needs an upstream correction; do not copy the
  label into a finding or a skill.
- **Axe version drift.** The canonical inventory recorded axe-core 4.11.1 for the
  three AAA rules; this checkout installs 4.14.1. The rule IDs and `wcag2aaa`
  tags are unchanged. Do not hard-code rule counts in skills.
- **Archives were never committed.** The README advertised
  `skills/<name>.skill` downloads, but no archive exists on the default branch or
  in history. Installation now documents `npx skills` and local packaging.

## What to preserve if this work is retired

- `skills/*/SYNC.md` as the source-to-skill record.
- `VOCABULARY_SYNC.md` as the shared-dependency map.
- `scripts/sync-check.sh` and `scripts/sync.mjs` as the deterministic checks.
- The rule that no skill is rewritten automatically and no metadata advances
  without a review decision.
- The distinction between structural validation and accessibility evaluation.
