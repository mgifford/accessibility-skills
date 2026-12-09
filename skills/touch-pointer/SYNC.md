# Sync Metadata

```yaml
canonical_source: examples/TOUCH_POINTER_ACCESSIBILITY_BEST_PRACTICES.md
last_synced_commit: "20135f40782c739be5afe78bba21a14c7eba1daf"
last_synced_date: "2026-12-09"
review_decision: updated
last_reviewed_commit: "20135f40782c739be5afe78bba21a14c7eba1daf"
skill_maintainer: ""
notes: >
  Fixed filename mismatch: this file previously pointed to
  TOUCH_POINTER_BEST_PRACTICES.md, but the canonical repo file is
  TOUCH_POINTER_ACCESSIBILITY_BEST_PRACTICES.md (matches sync-check.sh's
  mapping, which was already correct). Full resync performed. CORRECTION: Notable
  correction: canonical explicitly states a keyboard-only alternative does
  NOT by itself satisfy WCAG 2.5.1 (Pointer Gestures) or 2.5.7 (Dragging
  Movements) -- the alternative must work with a single pointer, without a
  path-based gesture or drag. Prior skill version didn't make this distinction
  clearly.

  DIVERGENCE: This skill's format (YAML frontmatter, severity-tagged
  sections, condensed Definition of Done checklist) intentionally differs
  from the canonical file's prose structure. Content substance is synced;
  presentation format is not expected to match verbatim.
```

## How to Update

1. Review diff linked in CI issue
2. Update SKILL.md
3. Set last_synced_commit to current SHA of mgifford/ACCESSIBILITY.md
4. Rebuild: `cd skills && zip -r touch-pointer.skill touch-pointer/`

## Review history

- 2026-12-08 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Added a concise pointer to the canonical Beyond AA guidance; AA requirements are unchanged.
- 2026-12-08 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Expanded the concise Beyond AA pointer into criteria-specific defaults, decisions and limits; AA requirements unchanged.
- 2026-12-09 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Reviewed canonical target-size guidance. Replaced the unconditional 44px description with the 2.5.8/2.5.5 requirements and exceptions; updated the pattern to max(44px, 2.75rem) and corrected severity wording.
- 2026-12-09 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Added a conditional canonical-repair retrieval note. Target and pointer guidance unchanged; no catalogue dependency recorded because the catalogue is unmerged.
