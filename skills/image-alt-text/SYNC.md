# Sync Metadata

Links this skill to its canonical source. Read by `.github/workflows/skill-sync-check.yml`.

## Source

```yaml
canonical_source: examples/IMAGE_ALT_TEXT_ACCESSIBILITY_BEST_PRACTICES.md
last_synced_commit: "ab8d2aafa35ef2af81e28ac75178e424dd4e6489"
last_synced_date: "2026-12-09"
review_decision: updated
last_reviewed_commit: "ab8d2aafa35ef2af81e28ac75178e424dd4e6489"
skill_maintainer: ""
notes: >
  Canonical example file exists in mgifford/ACCESSIBILITY.md.
  Skill content resynced, folding in new sections: identity/sensitive-attribute
  guidance (do not guess race, disability, emotion, etc.), CMS/authoring
  workflow requirements, AI-assisted alt text guidance, image maps, and
  responsive image/art-direction guidance.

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
5. Rebuild: `cd skills && zip -r image-alt-text.skill image-alt-text/`

## Review history

- 2026-12-09 reviewed ab8d2aafa35ef2af81e28ac75178e424dd4e6489: updated - Reviewed canonical guide. Added 1.4.9 real-text guidance and a 2.4.9 link-purpose cross-reference.
- 2026-12-09 reviewed ab8d2aafa35ef2af81e28ac75178e424dd4e6489: updated - Reviewed canonical alt-text guide. Added 1.4.9 real-text guidance, a 2.4.9 cross-reference, and corrected the description to allow documented 1.1.1 exemptions rather than claiming every non-text element needs alt text.
- 2026-12-09 reviewed ab8d2aafa35ef2af81e28ac75178e424dd4e6489: updated - Added a conditional canonical-repair retrieval note. Alt-text implementation and verification guidance unchanged; no catalogue dependency recorded because the catalogue is unmerged.
