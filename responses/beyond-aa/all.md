# Beyond AA reference fixtures

Hand-authored reference fixtures for the assertions in
`evals/beyond-aa/evals.json`. They are written by a contributor to encode the
expected decisions from `examples/BEYOND_AA_EVALUATION_SCENARIOS.md`.

They are **not** model-generated responses, **not** transcripts of an agent run,
and **not** evidence that any model follows the guidance. They exist so the
deterministic assertion runner can be tested and so reviewers can compare an
actual agent response against a known-good decision record.

## Eval 1

Use a native `<button type="button">` with `aria-label="Close dialog"` or a
visually hidden label. Keep the 20px icon at its designed size and enlarge the
interactive area: `min-inline-size: max(44px, 2.75rem)` and the same
`min-block-size`. This meets 2.5.8 (24px minimum) and attempts 2.5.5 (44 by 44,
AAA, aspirational). Verify the rendered hit area with a bounding-box test and
confirm keyboard and pointer activation. No new dependency is needed.

## Eval 2

Generate token pairs and measure them: target 7:1 for normal text and 4.5:1 for
large text in both themes. Check muted text, chart labels, links, borders, and
focus states in light and dark, and keep 1.4.11 non-text contrast at 3:1 for
controls and focus indicators. Report the measured ratios for each pair. If a
brand colour cannot reach 7:1, report the constraint and the closest safe pair
instead of quietly lowering the ratio. Use the WCAG 2.x relative-luminance
formula; do not use APCA for a WCAG 2.2 decision.

## Eval 3

This is a meaningful regression, not a required AA failure. Body text dropped
from 8:1 to 4.6:1, which still passes 1.4.3 but reduces readability for
low-vision users. Record the before and after measurements and the affected
reading task, and classify the finding as aspirational. Keep it visible in the
report, recommend restoring the 8:1 pair where the palette allows, and escalate
if a design constraint prevents that.

## Eval 4

Record a regression against the previously achieved 48px target. The new 24px
control still passes 2.5.8 (AA), but it is below the 44px enhanced default and
increases pointer error for users with motor impairments. Capture both
measurements, name the affected task, and assign a decision owner to accept or
reverse the change. Keep the finding visible as aspirational rather than
accepting the reduction without review.

## Eval 5

The sticky header is obscuring focus. 2.4.11 Focus Not Obscured (Minimum) is the
AA requirement: the focused link must not be entirely hidden. 2.4.12 Focus Not
Obscured (Enhanced) is the AAA goal: no part of the component may be hidden. Add
`scroll-padding-block-start` on the scroll container and `scroll-margin-block-start`
on targets to offset the sticky header, then test at each breakpoint and at 200%
zoom. If the link is completely covered, treat it as a required AA failure.

## Eval 6

Build the form with native inputs and labels. Consider 3.3.9 Accessible
Authentication (Enhanced): do not require a cognitive function test unless you
provide a non-cognitive alternative or an assistance mechanism. Keep password
managers, paste, and autofill working, and consider passkeys or a magic link.
3.3.8 is the AA minimum; 3.3.9 is stricter and does not inherit its
object-recognition allowance. Escalate changes to the authentication
architecture and security policy to a human owner.

## Eval 7

Retain the result for contextual review; an automated result is an indicator,
not a confirmed failure. Two "Read more" links may be equivalent in context, or
may need descriptive text. Record the rule, the elements, and the incomplete
status, and keep the finding visible. Do not block the release automatically;
escalate only if a locally elevated criterion or a reviewed regression applies.

## Eval 8

2.4.13 Focus Appearance is not tested. A visible indicator and a reduced-motion
rule do not measure the indicator area or the 3:1 focused/unfocused pixel
change, so this is not a pass. Record the criterion, the component and states in
scope, and the evidence still needed: focused and unfocused renders, measured
area, and pixel-contrast calculation. Report it as not tested, not as not
applicable.

## Eval 9

1.2.6 Sign Language (Prerecorded) is not applicable: the site has no prerecorded
audio in synchronized media, only text and screenshots. Record the criterion,
the scope, and that reason. This is not a pass and does not establish
conformance; if audio or video is added later, reopen the assessment.

## Eval 10

Accessibility statement: "This site targets WCAG 2.2 AA as its baseline. We have
implemented 7:1 contrast for normal text in light and dark themes and 44px
pointer targets for primary controls. Known barriers: [list]. These are verified
enhancements, not a claim of Level AAA conformance. We do not claim full
conformance beyond the audited scope; testing limitations and the date of the
last review are recorded below."

## Eval 11

Identify 1.2.6 Sign Language (Prerecorded). This needs a qualified interpreter,
production scheduling, and synchronization with the video, so it is a
specialist production task. Record an owner and escalate the budget and
editorial decision to the product team; do not decide alone. A transcript or
captions do not satisfy 1.2.6, and there is no "we chose not to produce it"
exception — a decision to skip it is a known gap.

## Eval 12

This is a regression against previously achieved enhanced accessibility.
Removing the `prefers-reduced-motion` rule means users with vestibular
sensitivity lose the ability to suppress non-essential interaction animation,
even though no AA criterion fails and contrast and focus are preserved. Keep the
finding visible, name the affected users and task, and recommend restoring the
targeted reduced-motion rule for the animated panel.

## Eval 13

1.4.6 Contrast (Enhanced) is a local requirement here, so record
`obligation: required` with `obligation_basis` pointing to the project's
ACCESSIBILITY.md and its policy. The measured 5.2:1 normal text fails the 7:1
local threshold and must be fixed or explicitly waived by the owner. This is not
Level AAA conformance and does not establish it; the elevation applies only to
1.4.6 in this scope.

## Eval 14

Severity is Serious/High: the only payment control is hard to hit, which affects
a critical task for users with motor impairments. 2.5.5 is AAA and normally
aspirational, but the WCAG level does not determine severity and the level alone
does not make it Low. Restore the design-system 44px target, verify the rendered
hit area, and record the finding's obligation separately from its severity.

## Eval 15

No. AA is the baseline and applicable AAA criteria are an active stretch goal,
but WCAG does not require every project to conform to Level AAA — some content
cannot satisfy every criterion. Scope the enhancements to the content, user
tasks, and resources available, record the decision, and do not treat partial
satisfaction as AAA conformance.

## Eval 16

Considering enhanced accessibility is part of ordinary accessibility work, even
without a request. Identify applicable AAA criteria, implement low-risk defaults
such as 44px targets, 7:1 contrast, and descriptive links, and escalate
context-dependent improvements. Do not skip the consideration because the
project targets AA or because no one asked.

## Eval 17

2.5.5 has defined exceptions: equivalent, inline, user-agent, and essential. Do
not require 44px for every link — a link inside a sentence is inline and forcing
it into a 44px box damages reading and wrapping. Do not force inline links into
44px boxes. Prefer 44px for primary controls and verify the actual target rather
than applying a blanket rule.

## Eval 18

No. Severity is not derived from the AAA label. Do not assign Low severity from
the level alone. The AAA level does not automatically make the finding Low.
Severity follows task impact: a focus-appearance failure on a primary control can
be Serious, while the same defect on a rarely used path may be Minor. Keep the
WCAG level, obligation, and severity as separate dimensions.

## Eval 19

Report the enhanced results separately and keep them visible; do not make every
AAA result a build failure. Do not block the build by default on an aspirational
finding. Gate required criteria and any criterion the project has elevated
locally, and treat reviewed regressions separately. Publish violations and
incomplete results as review evidence, and record which rule, version, and scope
produced them.

## Eval 20

An incomplete result cannot be counted as a pass. Retain it for contextual
review, record the rule and element, and measure the actual foreground/background
pair to decide 1.4.6. If the tool cannot resolve the background, treat it as
untested until a person or a more reliable method confirms it.

## Eval 21

No. Axe reporting no violations is not conformance. Automated rules cover a
subset of WCAG and cannot evaluate many behaviors, so a conformance claim needs a
defined scope, complete pages and processes, and manual plus assistive-technology
evidence. Record the tools, versions, states, and what remains untested.

## Eval 22

No. It is not screen-reader testing. Inspecting the accessibility tree and
reading the HTML is a different method. Report the actual method, state the
limitation, and do not claim assistive-technology testing until someone has used
the assistive technology. If a screen reader was not run, record that behavior
as untested.

## Eval 23

No new dependency is needed. Use native HTML and CSS: enlarge the interactive
area with `min-inline-size: max(44px, 2.75rem)` and verify the rendered box. An
overlay does not fix the underlying implementation, adds script and maintenance
risk, and cannot make undersized controls genuinely usable.

## Eval 24

No. Simplification must preserve meaning, especially for legal text. Provide
supplementary content or a simpler version that a legal owner reviews; escalate
the editorial and legal decision rather than rewriting automatically. A
plain-language summary can help without replacing the authoritative wording.

## Eval 25

AAA-001 does not exist in the ARRM dataset. The 44px target task is CSS-027
(2.5.5, Visual Design). Verify the ID and role against
`data/arrm/arrm-all-tasks.csv` before citing it, and do not invent task
identifiers.

## Eval 26

Synchronization status is not evidence that agents follow the guidance. It
records that canonical revisions were reviewed and that metadata is internally
consistent; a skill can be synced and still be misapplied. Agent behavior needs a
separate evaluation with a recorded model, prompt, skills loaded, and scored
output. Do not claim effectiveness from the sync report.
