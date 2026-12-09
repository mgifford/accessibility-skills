# ACCESSIBILITY-general reference fixtures

Hand-authored reference fixtures for `evals/ACCESSIBILITY-general/evals.json`.
They encode expected decisions; they are **not** model-generated responses and
do not demonstrate that a model or agent follows the skill.

## Eval 1

Use WCAG 2.2 AA as the quality bar, start with semantic HTML, and use ARIA only
to supplement semantics when native HTML cannot express the state. Include
keyboard operation, visible focus, text alternatives, and color independence in
the component checklist.

## Eval 2

Run keyboard-only navigation, complete at least one screen reader pass, and
verify behavior at 200% zoom before marking work as accessible. Automated tools
are useful but are not sufficient on their own.

## Eval 3

Prefer native controls like button and link so keyboard interaction works by
default, and avoid replacing them with custom div click handlers or other
non-semantic elements.

## Eval 4

Use a native `<button type="button">` with `aria-label="Close dialog"` or a
visually hidden label. Keep the 20px icon at its designed size and enlarge the
interactive area to at least 44 by 44 CSS pixels with
`min-inline-size: max(44px, 2.75rem)` and the matching block size. 2.5.8 sets the
AA minimum; 2.5.5 is the enhanced target and is worth implementing here. Verify
the rendered hit area and keyboard activation.

## Eval 5

A clean scan is a starting point, not conformance. First confirm the AA baseline
in the tested scope, then assess enhanced opportunities the scan cannot decide:
7:1 contrast for normal text, focus that stays fully visible under sticky
content, practical 44px pointer targets, link purpose from link text alone, and
error prevention or recovery. Record what was not tested, including manual and
assistive-technology behavior. The scan result is not proof of accessibility.

## Eval 6

Preserve the existing 7:1 contrast, fully visible focus, and 44px targets; they
are previously achieved strengths, not optional details. Record before and after
measurements for each. If the redesign reduces any of them, log a regression,
name the affected task, and escalate the trade-off to a decision owner rather
than accepting the reduction silently. AA still passing does not cancel the
regression.

## Eval 7

Attempt 7:1 for normal text and 4.5:1 for large text in both light and dark
themes. Measure the actual foreground/background pairs, including muted text,
links, borders, and focus states, and keep 1.4.11 non-text contrast at 3:1. If a
brand color cannot reach the enhanced ratio, report the constraint and the
closest safe pair instead of defaulting to the AA minimum without comment.

## Eval 8

The axe scan shows no violations in the tested scope; that is not conformance and
does not cover behaviors the rules cannot decide. The synchronization report
records that canonical revisions were reviewed; it is not evidence about agent
behavior. Separate required findings from aspirational opportunities, and state
which criteria and states remain untested.
