# Sync Metadata

```yaml
canonical_source: examples/ANCHOR_LINKS_ACCESSIBILITY_BEST_PRACTICES.md
last_synced_commit: "ca1058b047ebafe6362bbdaa601cd98347eb445b"
last_synced_date: "2026-12-09"
review_decision: updated
last_reviewed_commit: "ca1058b047ebafe6362bbdaa601cd98347eb445b"
skill_maintainer: ""
notes: >
  Canonical example file exists in mgifford/ACCESSIBILITY.md.
  Skill content resynced.
  CORRECTION: scroll-spy current-section marker is aria-current="location",
  not aria-current="true" as the prior skill version used. Also added
  heading permalinks, back-to-top pattern, SPA/router fragment-navigation
  guidance, and a common-failures table.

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
5. Rebuild: `cd skills && zip -r anchor-links.skill anchor-links/`

## Review history

- 2026-12-08 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Added a concise pointer to the canonical Beyond AA guidance; AA requirements are unchanged.
- 2026-12-08 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Expanded the concise Beyond AA pointer into criteria-specific defaults, decisions and limits; AA requirements unchanged.
- 2026-12-09 reviewed ca1058b047ebafe6362bbdaa601cd98347eb445b: updated - Added distilled page-structure menu (SkipTo) guidance: keep the native skip link, load as progressive enhancement, short destinations, access-key and CDN caveats.
