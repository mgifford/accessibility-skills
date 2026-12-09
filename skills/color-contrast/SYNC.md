# Sync Metadata

```yaml
canonical_source: examples/COLOR_CONTRAST_ACCESSIBILITY_BEST_PRACTICES.md
last_synced_commit: "438f8744a34a7634f2b7c946aeda9c22af69c281"
last_synced_date: "2026-12-09"
review_decision: updated
last_reviewed_commit: "438f8744a34a7634f2b7c946aeda9c22af69c281"
skill_maintainer: ""
notes: >
  Canonical example file exists in mgifford/ACCESSIBILITY.md.
  Skill content resynced, folding in light-dark() and prefers-contrast,
  color-mix()/contrast-color() caveats, opacity/overlay least-favorable-region
  testing, disabled-control nuance, and full component-state testing
  checklist. CORRECTION: Also removed a prior reference to axe rule IDs `focus-visible`
  and `focus-order-semantics` which do not exist in axe-core — canonical
  source flags these as a common citation error.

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
5. Rebuild: `cd skills && zip -r color-contrast.skill color-contrast/`

## Review history

- 2026-12-08 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Added a concise pointer to the canonical Beyond AA guidance; AA requirements are unchanged.
- 2026-12-08 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Expanded the concise Beyond AA pointer into criteria-specific defaults, decisions and limits; AA requirements unchanged.
- 2026-12-09 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Reviewed canonical contrast guidance. Added the token-generation sequence, rendered-pair measurement, constraint reporting, and added wcag21a to the axe baseline example.
- 2026-12-09 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Added a conditional canonical-repair retrieval note. Contrast implementation and verification guidance unchanged; no catalogue dependency recorded because the catalogue is unmerged.
- 2026-12-09 reviewed 438f8744a34a7634f2b7c946aeda9c22af69c281: updated - Updated to the published preference policy: precedence, less/custom, forced-colour and non-text AAA boundaries, state matrix; narrowed the skill trigger.
