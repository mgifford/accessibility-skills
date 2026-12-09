# Sync Metadata

```yaml
canonical_source: examples/BEHAVIORAL_ACCESSIBILITY_AUTOMATION.md
last_synced_commit: "c73109664569b19ba46a108197bbeecea9a5106f"
last_synced_date: "2026-12-09"
review_decision: updated
last_reviewed_commit: "c73109664569b19ba46a108197bbeecea9a5106f"
skill_maintainer: ""
notes: >
  New skill created to close a gap the canonical file itself documents:
  BEHAVIORAL_ACCESSIBILITY_AUTOMATION.md was added to mgifford/ACCESSIBILITY.md
  in commits 7e27347 and a5967b3, and explicitly states this repo did not yet
  have a corresponding skill. This skill distills sections 1-6 (why behavioral
  checks exist, result vocabulary, false positives at scale, Reflow risk detail,
  Focus Visible risk detail, fleet-scale operating model). Sections 7-9
  (tool comparison matrix, CWAC attribution/license detail, automation coverage
  matrix) are referenced but not duplicated here — see the canonical guide.

  DIVERGENCE: This skill's format (YAML frontmatter, severity-tagged sections,
  condensed Definition of Done checklist) intentionally differs from the
  canonical file's prose structure, matching this repo's existing skill
  conventions. Content substance is synced; presentation format is not
  expected to match verbatim.

  2026-07-26 sync pass (a5967b3 -> 69b2ee8, merge of PR #138): canonical guide
  added explicit "— shipped and tested" / "— documented gap, not implemented" /
  "— shipped, evidence only (no verdict)" markers to each Section 2 subsection
  heading, plus a new §2.9 "Implementation status at a glance" summary table.
  Reviewed SKILL.md against this and found no drift: the "Moderate: Documented
  Gaps (Not Yet Automated)" section and the "Key WCAG Criteria" list already
  called out focus obscuration (2.3), text resizing/zoom (2.5), text spacing
  (2.6), and content on hover/focus (2.7) as not-yet-automated, and the "Focus
  order evidence" callout under Focus Visible already treated the `stops`
  array as evidence for human review rather than a verdict — matching 2.4's
  new "shipped, evidence only" status. No SKILL.md content changes were
  needed this pass. Also reviewed commit 7993abd (broken relative link fix in
  ACCESSIBILITY-template.md) — not relevant to this skill's content.
```

## How to Update This Skill

When the canonical source changes and CI flags drift:

1. Open both files side-by-side
2. Review the diff linked in the GitHub issue/PR comment
3. Update `SKILL.md` to reflect new requirements, changed patterns, or removed guidance
4. Set `last_synced_commit` to the current commit SHA of `mgifford/ACCESSIBILITY.md`
5. Rebuild: `cd skills && zip -r behavioral-a11y.skill behavioral-a11y/`

## Review history

- 2026-11-12 reviewed 8ee537d2d537cf9d7075a03ef4f5bd855d4a6751: no-update-needed - The canonical behavioral guide only changed its Definition of Done link after the documentation move; no skill content change is needed.
- 2026-12-08 reviewed c73109664569b19ba46a108197bbeecea9a5106f: updated - Added a concise pointer to the canonical Beyond AA guidance; AA requirements are unchanged.
- 2026-12-08 reviewed c73109664569b19ba46a108197bbeecea9a5106f: updated - Expanded the concise Beyond AA pointer into criteria-specific defaults, decisions and limits; AA requirements unchanged.
- 2026-12-09 reviewed c73109664569b19ba46a108197bbeecea9a5106f: updated - Added a repair-verification note requiring the original condition to be rerun with before/after evidence. Behavioral checks unchanged; catalogue remains unmerged.
