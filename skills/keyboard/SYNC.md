# Sync Metadata

```yaml
canonical_source: examples/KEYBOARD_ACCESSIBILITY_BEST_PRACTICES.md
last_synced_commit: "a9a83eebd943d7bbfd5e7e75598ee5b5318138d5"
last_synced_date: "2026-12-09"
review_decision: updated
last_reviewed_commit: "a9a83eebd943d7bbfd5e7e75598ee5b5318138d5"
skill_maintainer: ""
notes: >
  Canonical example file exists in mgifford/ACCESSIBILITY.md.
  Skill content resynced from canonical source. CORRECTION: Notable change: canonical
  now recommends native <dialog>/showModal() as the preferred modal pattern
  over manually applying inert to siblings; skill updated to match. Also
  added: aria-hidden does not block keyboard focus (distinct from inert),
  non-modal disclosure/popover guidance, character-key shortcuts (2.1.4),
  and the hidden/inert/aria-hidden mechanism comparison table.

  DIVERGENCE: This skill's format (YAML frontmatter, severity-tagged
  sections, condensed Definition of Done checklist) intentionally differs
  from the canonical file's prose structure. Content substance is synced;
  presentation format is not expected to match verbatim.
```

## How to Update This Skill

When the canonical source changes and CI flags drift:

1. Open both files side-by-side
2. Review the diff linked in the GitHub issue/PR comment
3. Update `SKILL.md` to reflect new requirements, changed patterns, or removed guidance
4. Set `last_synced_commit` to the current commit SHA of `mgifford/ACCESSIBILITY.md`
5. Rebuild: `cd skills && zip -r keyboard.skill keyboard/`

## Review history

- 2026-11-12 reviewed 25a354624bc81bb54d0cf80a88d92de24db6b326: updated - Added a concise tabbed-interface note covering activation, focus, print, and linear fallback.
- 2026-12-08 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Added a concise pointer to the canonical Beyond AA guidance; AA requirements are unchanged.
- 2026-12-08 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Expanded the concise Beyond AA pointer into criteria-specific defaults, decisions and limits; AA requirements unchanged.
- 2026-12-09 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Reviewed canonical enhanced-focus guidance. Added clipping, sticky, overlay, scroll, and zoom verification and clarified the 2.4.11 AA and 2.4.12 AAA distinction.
- 2026-12-09 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Added a conditional canonical-repair retrieval note. Keyboard implementation and verification guidance unchanged; no catalogue dependency recorded because the catalogue is unmerged.
- 2026-12-09 reviewed a9a83eebd943d7bbfd5e7e75598ee5b5318138d5: updated - Added a pointer that a page-structure menu such as SkipTo can supplement the skip link; native skip link and landmarks remain required.
