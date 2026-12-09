# Sync Metadata

```yaml
canonical_source: examples/USER_PERSONALIZATION_ACCESSIBILITY_BEST_PRACTICES.md
last_synced_commit: "438f8744a34a7634f2b7c946aeda9c22af69c281"
last_synced_date: "2026-12-09"
review_decision: updated
last_reviewed_commit: "438f8744a34a7634f2b7c946aeda9c22af69c281"
skill_maintainer: ""
notes: >
  Canonical example file exists in mgifford/ACCESSIBILITY.md.
  Substantial resync. CORRECTION: Notable correction: canonical explicitly flags "force
  all animations to 0.01ms !important" as a common failure (it can break
  state-change logic depending on transitionend/animationend) -- prior skill
  version used exactly this blanket pattern as its recommended approach.
  Also corrected prefers-contrast handling to cover more/less/custom (prior
  version only handled "more"), and added the System -> explicit override ->
  Reset precedence model, validated-allowlist persistence pattern, and
  privacy/fingerprinting guidance.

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
5. Rebuild: `cd skills && zip -r user-personalization.skill user-personalization/`

## Review history

- 2026-11-12: added a concise reference to the reviewed `<theme-switcher>` component. The canonical `USER_PERSONALIZATION_ACCESSIBILITY_BEST_PRACTICES.md` source did not change, so no source revision was advanced; the registry entry records the component metadata.
- 2026-12-08 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Added a concise pointer to the canonical Beyond AA guidance; AA requirements are unchanged.
- 2026-12-08 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Expanded the concise Beyond AA pointer into criteria-specific defaults, decisions and limits; AA requirements unchanged.
- 2026-12-09 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Reviewed canonical personalization guide. Added the reading-presentation default (65ch measure, 1.5 line height, start alignment, wrapping) with the 1.4.8 limits; preference and enhanced-contrast guidance unchanged.
- 2026-12-09 reviewed 438f8744a34a7634f2b7c946aeda9c22af69c281: updated - Updated: site-control precedence, custom fallback, inverted colours, enhanced distinctions; prefers-reduced-data changed from a minor feature to deferred/no dependency.
