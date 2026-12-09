# Sync Metadata

```yaml
canonical_source: examples/MANUAL_ACCESSIBILITY_TESTING_GUIDE.md
last_synced_commit: "a9a83eebd943d7bbfd5e7e75598ee5b5318138d5"
last_synced_date: "2026-12-09"
last_reviewed_commit: "a9a83eebd943d7bbfd5e7e75598ee5b5318138d5"
review_decision: updated
skill_maintainer: ""
notes: >
  Canonical example file exists in mgifford/ACCESSIBILITY.md.
  Skill content resynced from canonical source, folding in new sections
  (component workflow tests for forms/modals/SPAs, issue documentation
  template, disability-inclusive testing participation, quick-reference
  checklists) into the existing severity-tagged skill format.

  2026-07-25 (commit c8f7f47): split SC 1.4.10 Reflow testing from SC 1.4.4
  Resize Text testing with the precise two-dimensional-layout exception;
  split SC 2.4.7 Focus Visible / SC 1.4.11 Non-text Contrast / SC 2.4.13
  Focus Appearance into distinct checks; added CWAC screenshot-difference
  testing description and its documented limitations; linked to the new
  skills/behavioral-a11y/SKILL.md for the automated Reflow risk and Focus
  Visible risk indicators referenced by the canonical guide.

  DIVERGENCE: This skill's format (YAML frontmatter, severity-tagged
  sections, condensed Definition of Done checklist) intentionally differs
  from the canonical file's prose structure. Content substance is synced;
  presentation format is not expected to match verbatim.
```

## Review history

- 2026-11-11 review (c8f7f47 -> a5967b3): canonical added the precise SC 1.4.10 exception wording, the 320 CSS-pixel/400%-zoom equivalence, single-column clarification, and the reusable Playwright Reflow module reference. The skill already contained that guidance; no SKILL.md content change was needed. Metadata advanced after review.
- 2026-12-08 reviewed c73109664569b19ba46a108197bbeecea9a5106f: updated - Added a concise pointer to the canonical Beyond AA guidance; AA requirements are unchanged.
- 2026-12-08 reviewed c73109664569b19ba46a108197bbeecea9a5106f: updated - Expanded the concise Beyond AA pointer into criteria-specific defaults, decisions and limits; AA requirements unchanged.
- 2026-12-09 reviewed c73109664569b19ba46a108197bbeecea9a5106f: updated - Reviewed canonical testing guide. Corrected the focus criterion list: 2.4.11 is Focus Not Obscured (Minimum, AA); 2.4.12 and 2.4.13 are AAA. No requirement level was changed.
- 2026-12-09 reviewed c73109664569b19ba46a108197bbeecea9a5106f: updated - Added a repair-verification note requiring the original condition to be rerun with before/after evidence. Manual procedures unchanged; catalogue remains unmerged.
- 2026-12-09 reviewed c73109664569b19ba46a108197bbeecea9a5106f: updated - Second review after adding the tool-availability reporting subsection. Manual procedures unchanged; catalogue remains unmerged.
- 2026-12-09 reviewed a9a83eebd943d7bbfd5e7e75598ee5b5318138d5: updated - Added a conditional page-structure menu keyboard check (early Tab stop, clear name, arrows, Enter, Escape, documented access key, no-JS skip link).

## How to Update This Skill

When the canonical source changes and CI flags drift:

1. Open both files side-by-side
2. Review the diff linked in the GitHub issue/PR comment
3. Update `SKILL.md` to reflect new requirements, changed patterns, or removed guidance
4. Set `last_synced_commit` to the current commit SHA of `mgifford/ACCESSIBILITY.md`
5. Rebuild: `cd skills && zip -r manual-testing.skill manual-testing/`
