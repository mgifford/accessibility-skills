# Sync Metadata

```yaml
canonical_source: examples/NAVIGATION_ACCESSIBILITY_BEST_PRACTICES.md
last_synced_commit: "a9a83eebd943d7bbfd5e7e75598ee5b5318138d5"
last_synced_date: "2026-12-09"
review_decision: updated
last_reviewed_commit: "a9a83eebd943d7bbfd5e7e75598ee5b5318138d5"
skill_maintainer: ""
notes: >
  Canonical example file exists in mgifford/ACCESSIBILITY.md.
  Skill content resynced. CORRECTION: Notable correction: responsive/mobile nav should be
  a non-modal disclosure by default (no inert on the rest of the page) unless
  it's genuinely a modal drawer with full modal implementation — prior skill
  version instructed applying inert to background for any mobile nav. Also
  corrected aria-current guidance (page/step/location/date/time vs blanket
  "true"), and added Multiple Ways (2.4.5) and Consistent Navigation (3.2.3).
  Retained skill-specific AT-context table and CMS notes (Drupal/WordPress)
  not present in canonical source as added value.

  DIVERGENCE: This skill's format (YAML frontmatter, severity-tagged
  sections, condensed Definition of Done checklist) intentionally differs
  from the canonical file's prose structure. Content substance is synced;
  presentation format is not expected to match verbatim.
```

## How to Update

1. Review diff linked in CI issue
2. Update SKILL.md
3. Set last_synced_commit to current SHA of mgifford/ACCESSIBILITY.md
4. Rebuild: `cd skills && zip -r navigation.skill navigation/`

## Review history

- 2026-12-08 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Added a concise pointer to the canonical Beyond AA guidance; AA requirements are unchanged.
- 2026-12-08 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Expanded the concise Beyond AA pointer into criteria-specific defaults, decisions and limits; AA requirements unchanged.
- 2026-12-09 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Reviewed canonical navigation guide. Corrected the description so <nav> is required for major navigation regions, not every incidental link list; added current-location guidance.
- 2026-12-09 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Added a conditional canonical-repair retrieval note. Navigation implementation and verification guidance unchanged; no catalogue dependency recorded because the catalogue is unmerged.
- 2026-12-09 reviewed a9a83eebd943d7bbfd5e7e75598ee5b5318138d5: updated - Added a pointer that a page-structure menu such as SkipTo can supplement the skip link; native skip link remains required.
