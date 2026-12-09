# Sync Metadata

```yaml
canonical_source: examples/LIGHT_DARK_MODE_ACCESSIBILITY_BEST_PRACTICES.md
last_synced_commit: "2c68fa1a9c214f7f8df4e7326742962be82e3bea"
last_synced_date: "2026-12-09"
last_reviewed_commit: "2c68fa1a9c214f7f8df4e7326742962be82e3bea"
review_decision: updated
skill_maintainer: ""
notes: >
  Canonical example file exists in mgifford/ACCESSIBILITY.md.
  Canonical now requires a native single-choice control (radios in a fieldset
  with a legend, or a select) and explicitly rejects three independent
  aria-pressed buttons. This skill follows that: the selector is a fieldset
  with a legend and three native radios, selection is exposed by the checked
  radio, and the old three-button divergence is retired. The light-dark-mode
  eval no longer requires aria-pressed.

  2026-07-22: added a reference to examples/MODERN_CSS_THEME_ARCHITECTURE.md,
  a canonical file with no other skill link anywhere in this repo. It covers
  semantic design tokens and theme architecture that complements this
  skill's content; not folded into the skill body itself, just linked.
```

## Review history

- 2026-11-11 sync (1374d8f -> f7e3c24): canonical was restructured around required outcomes, System/Light/Dark selection, forced-colours, and the separation of `prefers-contrast` from `prefers-color-scheme`. The skill already covered the three-option selector, storage, anti-flash, forced-colours, and reduced-motion requirements; added a concise "Increased and Reduced Contrast Preferences" section so the skill no longer omits that distinct preference. No wholesale copy of the rewritten canonical guide.
- 2026-11-12 reviewed 25a354624bc81bb54d0cf80a88d92de24db6b326: updated - Added a web component option referencing theme-switcher, with fallback and testing boundaries.
- 2026-12-08 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Added a concise pointer to the canonical Beyond AA guidance; AA requirements are unchanged.
- 2026-12-08 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Expanded the concise Beyond AA pointer into criteria-specific defaults, decisions and limits; AA requirements unchanged.
- 2026-12-09 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Reviewed canonical theme guide. Corrected 2.4.11 from Focus Appearance to Focus Not Obscured (Minimum, AA), added 2.4.13 as AAA, and fixed the Understanding links.
- 2026-12-09 reviewed 20135f40782c739be5afe78bba21a14c7eba1daf: updated - Added a conditional canonical-repair retrieval note. Theme implementation and verification guidance unchanged; no catalogue dependency recorded because the catalogue is unmerged.
- 2026-12-09 reviewed 438f8744a34a7634f2b7c946aeda9c22af69c281: updated - Updated: custom contrast, system colours as a design option, forced-colour corrections, enhanced distinctions, System override; removed forced-color-adjust:none and the light-dark()-primary claim.
- 2026-12-09 reviewed 2c68fa1a9c214f7f8df4e7326742962be82e3bea: updated - Canonical now requires a native single-choice control and forbids three aria-pressed toggle buttons. Replaced the button pattern with fieldset/legend/native radios across HTML, CSS, JS, failure patterns, tests and checklist; removed the old three-button divergence; updated evals/light-dark-mode/evals.json.

## How to Update This Skill

When the canonical source changes and CI flags drift:

1. Open both files side-by-side
2. Review the diff linked in the GitHub issue/PR comment
3. Update `SKILL.md` to reflect new requirements, changed patterns, or removed guidance
4. Set `last_synced_commit` to the current commit SHA of `mgifford/ACCESSIBILITY.md`
5. Rebuild: `cd skills && zip -r light-dark-mode.skill light-dark-mode/`
