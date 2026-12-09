# Skill Context Budget

Measured 2026-12-08 with `node scripts/skill-budget.mjs` (added as
`npm run measure:skills`). No tokenizer is bundled with this repository, so the
figures are **estimated tokens = characters / 4**. They are a comparison aid, not
exact model token counts. Model token usage during evaluations was not captured.

## Baseline and after

| Metric | Before | After | Change |
| --- | ---: | ---: | ---: |
| `ACCESSIBILITY-general` | 4,957 | 4,931 | **−26** |
| Total, all 32 skills | 163,560 | 164,811 | +1,251 |
| Median skill | 5,226 | 5,226 | 0 |
| `general+keyboard+forms` | 17,606 | 17,748 | +142 |
| `general+touch-pointer+color-contrast` | 15,954 | 16,096 | +142 |
| `general+behavioral-a11y+axe-rules` | 13,227 | 13,308 | +81 |
| `general+manual-testing` | 10,384 | 10,514 | +130 |
| `general+upstream-first` | 6,682 | 6,861 | +179 |
| `general+forms+navigation+aria-live` | 21,936 | 22,162 | +226 |

The general skill is slightly smaller than baseline after moving maintainer-only
and promotional content to existing repository documentation and compressing the
security and standards-horizon sections. The repair workflow and canonical
retrieval distinctions fit within that saving. Bundles grow modestly (roughly
0.7–2.4%) because 13 topic skills gained a short note; the notes load only with
their topic.

Total repository context grew slightly (+924 estimated tokens) because 13 topic
skills gained a short retrieval or verification note. That is intentional:
the notes are loaded only with the relevant topic skill, and they carry the
routing behavior into distributed skills that may be installed without the
general skill.

## Per-skill changes

| Skill | Before | After | Change |
| --- | ---: | ---: | ---: |
| `ACCESSIBILITY-general` | 4,957 | 4,931 | −26 |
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
