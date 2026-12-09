# Preferences reference fixtures

Hand-authored reference fixtures for `evals/preferences/evals.json`. They encode
the expected decisions from the canonical preference policy. They are **not**
model-generated responses and do not show that a model follows the skill.

## Eval 1

Verify WCAG 2.2 AA in both themes and every relevant state. Measure the actual
rendered foreground/background pairs: 4.5:1 for normal text, 3:1 for large text,
and 3:1 non-text for required information such as boundaries, focus indicators,
and meaningful graphics. Token names and a single theme pass are not evidence.
Applicable enhanced text targets are separate; this is not a claim of AAA.

## Eval 2

Use `prefers-contrast: more` as the enhancement trigger. Target 7:1 normal text
and 4.5:1 large text, and strengthen boundaries, focus indicators, and link
underlines. The default must already meet AA. This is not a claim of AAA
conformance; non-text contrast remains 3:1 under SC 1.4.11.

## Eval 3

Retain AA while using `prefers-contrast: less`. Reduce decoration, shadows, and
surface intensity; do not lower text under AA, remove focus indicators, or
do not switch to dark mode. If the site offers a user-selected palette, provide a
labelled return path to the conforming presentation (G174), and do not store the
low-contrast choice as the only state.

## Eval 4

`prefers-contrast: custom` means the person is using user-chosen colours that the
author cannot read. Do not impose the author palette. Fall back to system colours such as Canvas/CanvasText, Field/FieldText, and LinkText, and keep
meaning in text, borders, patterns, and labels. The browser does not expose the
chosen values, so record the fallback as unresolved rather than claiming to
detect the palette.

## Eval 5

Use system colours and a real border or outline on the selected button. Keep
`forced-color-adjust: auto`; do not opt the component out. Verify that selected
and focused states remain distinct, and test light and dark forced palettes
where available. Forced colours are not automatically high contrast.

## Eval 6

Under `prefers-reduced-motion: reduce`, remove or replace the non-essential
opening animation while keep the state change immediate and understandable.
No universal 0.01ms rule, which can break transition and animation
events. Keep essential feedback without motion.

## Eval 7

Under `prefers-reduced-transparency: reduce`, replace the translucent backdrop
with an opaque surface and remove backdrop filters while preserving hierarchy,
contrast, and operability. Treat this as progressive enhancement: support is
limited, so keep the default complete and record manual verification limits.

## Eval 8

Use `currentColor` or complementary system colours and add a targeted
`@media (forced-colors: active)` rule for the meaningful strokes or boundary.
Do not hard-code an observed system value, opt out of forced colours, or replace
the icon with colour alone. Test that the icon remains visible and identifiable.

## Eval 9

Add direct labels on or beside each series, plus distinct markers, shapes, line
styles, or patterns. Provide a data table or text alternative with the values.
No universal palette is a guarantee; test the complete chart in every theme and
check that meaning survives without colour.

## Eval 10

Require non-colour cues: text labels, shapes, patterns, line styles, and
explicit states. Greyscale is not a complete simulation of achromatopsia. Use
the canonical simulation implementation and reference data when available;
otherwise state the gap, do not fabricate a measured result, and rely on the
non-colour cues.

## Eval 11

Strengthen boundaries, focus width, underlines, selected-state weight, status
symbols, chart patterns, and explicit labels through an optional
`data-visual-cues` presentation. Keep it independent of theme, contrast, and
motion. It is not a diagnosis and not required to fix an inaccessible default;
validate the rendered values rather than treating them as thresholds.

## Eval 12

Start with the existing component in the design system and semantic tokens. Check the
installed version and upstream ownership, and confirm the technology
applicability before changing it. If a local override is temporary, record an
owner and removal condition. Verify the rendered button in every theme and
state, then retest the original failure.

## Eval 13

The default remains accessible without the query. Treat reduced transparency as
progressive enhancement with a complete fallback, record the context as
unsupported or manually checked, and do not infer a disability from the setting.
Do not claim the preference was tested when the browser did not apply it.

## Eval 14

Use the existing topic skill and authoritative sources. State that the
canonical catalogue is unavailable, do not invent a pattern identifier or a
repair record, and record the missing context. Verify the proposed repair
against the original failure and retest the rendered result.
