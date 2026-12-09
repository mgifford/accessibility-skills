# Sync Metadata

Links this skill to its canonical source. Read by `.github/workflows/skill-sync-check.yml`.

## Source

```yaml
canonical_source: examples/CI_CD_ACCESSIBILITY_BEST_PRACTICES.md
last_synced_commit: "c73109664569b19ba46a108197bbeecea9a5106f"
last_synced_date: "2026-12-09"
last_reviewed_commit: "c73109664569b19ba46a108197bbeecea9a5106f"
review_decision: updated
skill_maintainer: ""
notes: >
  2026-07-27 sync pass (a5967b3 -> a4ccf27, mgifford/ACCESSIBILITY.md,
  "Release finding schema 2.1: add policy classification"): added the
  AAA-under-AA-target obligation note to "Core Mandate"; mapped "Critical:
  Risk Indicators and Build Gates" default CI treatments onto
  policy.handling (report/review/suppress) values; cross-referenced
  "Baselines, Suppressions, and Exceptions" to the policy.suppression
  vocabulary (scope, reason, evidence, owner, review/expiry date) without
  changing its required-field list. Did not change the severity scale, the
  layered testing model, or the workflow security/AI-remediation sections
  -- those were not affected. See VOCABULARY_SYNC.md.

  PRIOR notes, retained for history:

  Canonical example file exists in mgifford/ACCESSIBILITY.md; that guide
  explicitly states sync with this skill is NOT automatic.
  Substantial resync. CORRECTIONS: Key corrections carried over: Lighthouse/axe scores are
  not conformance percentages; tool severity labels are triage inputs, not
  project severity (mapped via task-impact table, not 1:1 axe severity);
  hardened workflow security (persist-credentials: false, avoid
  pull_request_target for untrusted PRs, full commit SHA pinning); reworked
  AI remediation section to explicitly treat all scan/issue input as
  untrusted, require manual-trigger-only workflows with read-only token scope
  and shell/URL/memory tool denial, and never let the agent commit/push/merge
  itself. Removed the prior "Zero-Debt / 100% Lighthouse" framing which
  canonical no longer uses.

  2026-07-25 (commit a5967b3, via BEHAVIORAL_ACCESSIBILITY_AUTOMATION.md):
  added "Risk Indicators and Build Gates" section — behavioral checks
  (Reflow risk, Focus Visible risk) produce indicators, not conformance
  verdicts; added the default CI treatment table and fleet-scan
  requirements (root-cause clustering, reviewed baselines, exception
  expiry, periodic clean-result sampling). Cross-references new
  skills/behavioral-a11y/SKILL.md.

  DIVERGENCE: This skill's format (YAML frontmatter, severity-tagged
  sections, condensed Definition of Done checklist) intentionally differs
  from the canonical file's prose structure. Content substance is synced;
  presentation format is not expected to match verbatim.
```

## Review history

- 2026-11-11 sync (a4ccf27 -> 9368ef6): canonical added "Beyond axe-core" behavioral interaction contracts (Tab reachability, disclosure/dialog state, post-submit error linkage, repeated-component contracts), fixture/failure cautions, and the Intopia Playwright reference. Added the concise "Behavior a rule scan cannot settle" subsection to SKILL.md. Did not copy the full canonical section or its test code.
- 2026-12-08 reviewed c73109664569b19ba46a108197bbeecea9a5106f: updated - Added a concise pointer to the canonical Beyond AA guidance; AA requirements are unchanged.
- 2026-12-08 reviewed c73109664569b19ba46a108197bbeecea9a5106f: updated - Expanded the concise Beyond AA pointer into criteria-specific defaults, decisions and limits; AA requirements unchanged.
- 2026-12-09 reviewed c73109664569b19ba46a108197bbeecea9a5106f: updated - Reviewed canonical CI guidance. Added wcag21a, separate baseline and enhanced result handling, preserved incomplete results, and clarified the gate policy.

## How to Update This Skill

When the canonical source changes and CI flags drift:

1. Open both files side-by-side
2. Review the diff linked in the GitHub issue/PR comment
3. Update `SKILL.md` to reflect new requirements, changed patterns, or removed guidance
4. Set `last_synced_commit` to the current commit SHA of `mgifford/ACCESSIBILITY.md`
5. Rebuild: `cd skills && zip -r ci-cd.skill ci-cd/`
