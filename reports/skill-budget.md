# Skill Context Budget

Measured 2026-12-08 with `node scripts/skill-budget.mjs` (added as
`npm run measure:skills`). No tokenizer is bundled with this repository, so the
figures are **estimated tokens = characters / 4**. They are a comparison aid, not
exact model token counts. Model token usage during evaluations was not captured.

## Baseline and after

| Metric | Before | After | Change |
| --- | ---: | ---: | ---: |
| `ACCESSIBILITY-general` | 4,957 | 4,767 | **−190** |
| Total, all 32 skills | 163,560 | 164,647 | +1,087 |
| Median skill | 5,226 | 5,226 | 0 |
| `general+keyboard+forms` | 17,606 | 17,584 | −22 |
| `general+touch-pointer+color-contrast` | 15,954 | 15,932 | −22 |
| `general+behavioral-a11y+axe-rules` | 13,227 | 13,144 | −83 |
| `general+manual-testing` | 10,384 | 10,350 | −34 |
| `general+upstream-first` | 6,682 | 6,697 | +15 |
| `general+forms+navigation+aria-live` | 21,936 | 21,998 | +62 |

The general skill became smaller after moving maintainer-only and promotional
content to existing repository documentation and compressing the security and
standards-horizon sections. The new repair workflow and tool-availability
guidance therefore did not increase the most frequently loaded skill. Most
common bundles are flat or smaller; the two largest illustrative bundles grow
modestly because the topic notes accumulate.

Total repository context grew slightly (+924 estimated tokens) because 13 topic
skills gained a short retrieval or verification note. That is intentional:
the notes are loaded only with the relevant topic skill, and they carry the
routing behavior into distributed skills that may be installed without the
general skill.

## Per-skill changes

| Skill | Before | After | Change |
| --- | ---: | ---: | ---: |
| `ACCESSIBILITY-general` | 4,957 | 4,767 | −190 |
| `upstream-first` | 1,725 | 1,930 | +205 |
| `forms`, `keyboard`, `navigation`, `aria-live-regions`, `color-contrast`, `light-dark-mode`, `touch-pointer`, `image-alt-text`, `svg` | — | — | +84 each |
| `behavioral-a11y`, `axe-rules`, `cli-audit` | — | — | +53 to +54 each |
| `manual-testing` | 5,427 | 5,583 | +156 |

`upstream-first` grew because it now carries an explicit dependency-repair
checklist; it is still under 2,000 estimated tokens.

## Duplication candidates

These were counted but deliberately not mass-rewritten:

- 29 skills contain a `Severity Scale` section;
- 27 contain a `Definition of Done Checklist`;
- 27 contain a `Key WCAG Criteria` section;
- 21 contain a `Beyond AA` section;
- every mirrored skill repeats a canonical-source header.

Consolidating severity scales or WCAG lists into one shared reference would
reduce repository text, but it would also make each distributed skill depend on a
file that may not be installed with it. The current duplication is acceptable
until an evaluation shows a measurable context or accuracy benefit from moving
it. Shortening a skill is not a goal by itself.

## Method and limitations

- Estimate only; different models tokenize markup and code differently.
- The measurement covers `SKILL.md` only, not references, `SYNC.md`, evals, or
  the agent harness's system prompt.
- Bundles are illustrative, not a claim about every task.
- No model token usage was available from the exploratory comparison; that
  remains an open measurement.
