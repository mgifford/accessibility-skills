---
name: beyond-aa
description: >
  Load this skill when planning, implementing, or reviewing accessibility
  beyond the WCAG 2.2 Level AA baseline, or when deciding whether an
  individual Level AAA criterion should be implemented, deferred, or elevated.
  Use it with the topic skill for implementation detail. It does not require
  or claim full Level AAA conformance.
---

# Beyond AA Agent Skill

> **Canonical source**: `examples/BEYOND_AA_BEST_PRACTICES.md` in
> `mgifford/ACCESSIBILITY.md`. The canonical guide is authoritative.

WCAG 2.2 Level AA is the baseline, not the ceiling. Pursue applicable Level AAA
criteria where they improve the user experience without disproportionate cost,
regression, security risk, or material functional constraint.

Satisfying individual criteria — or many of them — does not establish Level AAA
conformance. Do not create an AAA score, percentage, or partial-conformance badge.

## Default behavior

For each new or modified feature:

1. Identify required criteria and applicable AAA opportunities.
2. Check existing accessibility strengths that must be preserved.
3. Implement low-risk enhancements within scope.
4. Escalate significant trade-offs to a human.
5. Report verified improvements, remaining opportunities, and untested criteria.

Consideration is proportional to the feature, the affected user tasks, and the
risk. A new native button can use an enhanced target without approval. A new
authentication flow cannot change security architecture without one.

## Category 1: preferred defaults

Implement these during ordinary work unless there is a concrete reason not to.
The limits are part of the requirement, not optional caveats.

| Criterion | Preferred default | Limit to respect |
| --- | --- | --- |
| 1.3.6 Identify Purpose | Native landmarks, named repeated regions, correct `autocomplete` tokens, named icon controls. | Covers programmatic purpose, not visual clarity. Decorative icons do not need names. Naming a few regions does not establish conformance for every control in scope. |
| 1.4.6 Contrast (Enhanced) | 7:1 normal text; 4.5:1 large text, in every theme and state. | `prefers-contrast: more` is the natural trigger; the default must already meet AA. Measure rendered pairs. 1.4.11 remains 3:1; there is no normative AAA non-text ratio. |
| 1.4.9 Images of Text (No Exception) | Real text; reserve images of text for decoration or essential presentation. | Logotypes are excepted. |
| 2.1.3 Keyboard (No Exception) | Every function keyboard operable, including drag, media, canvas, and shortcuts. | The essential-activity exception from 2.1.1 does not carry over to AAA. |
| 2.2.3 No Timing | No time limit, unless timing is essential to the activity, or the content is non-interactive synchronized media or a real-time event. | Remaining time limits still need 2.2.1 and 2.2.6 treatment. |
| 2.3.2 Three Flashes | Nothing flashes more than three times in any one second. | Flashes below the general and red flash thresholds are excepted. |
| 2.3.3 Animation from Interactions | Non-essential interaction-triggered motion can be disabled; keep state changes understandable without motion. | Essential motion may remain. A reduced-motion rule on one component does not cover other applicable animation. |
| 2.4.8 Location | Breadcrumbs, step state, `aria-current`, clear page and section identity. | Requires location information; a highlighted menu item alone may not convey position in a process. |
| 2.4.9 Link Purpose (Link Only) | Link text alone identifies the link's purpose. | Surrounding context cannot substitute at this level; each link must make sense from its text. |
| 2.4.10 Section Headings | Descriptive real headings organise the content. | Headings organise sections; not every fragment needs one. |
| 2.4.12 Focus Not Obscured (Enhanced) | No part of the focused component is hidden by author-created content. | 2.4.11 still requires partial visibility. Sticky headers, footers, overlays, and scroll padding are the usual causes. |
| 2.4.13 Focus Appearance | Indicator area at least equal to a 2 CSS pixel thick perimeter of the unfocused component, and a 3:1 contrast change between focused and unfocused pixels. | Applies to author-controlled indicators; user-agent indicators, and cases where the author modifies neither indicator nor background, are excepted. A 3px ring is a starting point, not proof. |
| 2.5.5 Target Size (Enhanced) | 44 by 44 CSS pixels. | Equivalent, inline, user-agent, and essential exceptions apply. Do not force inline prose links into boxes. |
| 2.5.6 Concurrent Input Mechanisms | Keyboard, touch, pointer, and speech remain available together. | Restriction is allowed where essential, required for security, or required to respect user settings. |
| 3.1.3 Unusual Words | Define jargon, idioms, and restricted terms. | Applies where a word or phrase is used in an unusual or restricted way. |
| 3.1.4 Abbreviations | Expand on first use or provide a glossary mechanism. | Applies where the expanded form is needed to understand the content. |
| 3.2.5 Change on Request | Context changes only on user request, or a mechanism turns automatic changes off. | Predictable automatic changes still need the off mechanism. |

## Category 2: contextual decisions

Raise these when the relevant feature is designed or changed.

| Criterion | Decision to raise |
| --- | --- |
| 1.4.8 Visual Presentation | A mechanism for foreground/background choice and line width, plus non-justified text, line spacing of at least 1.5, and 200% resizing without assistive technology. |
| 2.2.4 Interruptions | Postpone or suppress non-emergency interruptions. |
| 2.2.5 Re-authenticating | Continue the activity without data loss after re-authenticating. |
| 2.2.6 Timeouts | Warn of the duration of inactivity that could cause data loss, unless data is preserved for more than 20 hours. |
| 3.1.5 Reading Level | Supplementary content, or a version that does not require reading ability beyond lower secondary education. |
| 3.1.6 Pronunciation | A mechanism where meaning depends on pronunciation. |
| 3.3.5 Help | Context-sensitive help at the point of need. |
| 3.3.6 Error Prevention (All) | Every submission is reversible, checked with correction, or reviewable and confirmable. |
| 3.3.9 Accessible Authentication (Enhanced) | No cognitive function test unless an alternative or assistance mechanism is provided. |

3.3.9 is stricter than 3.3.8. The object-recognition and user-provided-content
allowances in 3.3.8 do not carry over, so those tests need a permitted
alternative or mechanism here. Supporting password managers and paste is
necessary but not sufficient on its own.

## Category 3: specialist investments

Identify during planning; these need production resources or specialist review.

| Criterion | Requirement | Applicability and exception |
| --- | --- | --- |
| 1.2.6 Sign Language (Prerecorded) | Sign-language interpretation for all prerecorded audio in synchronized media. | No exception. Deciding not to produce it is a known gap, not a permitted exception. |
| 1.2.7 Extended Audio Description (Prerecorded) | Extended description that pauses video where pauses in foreground audio are insufficient. | Applies only where standard audio description cannot convey the visual information within existing pauses. |
| 1.2.8 Media Alternative (Prerecorded) | A complete text alternative for prerecorded synchronized media and prerecorded video-only media. | Must present equivalent information, not a summary. Captions alone are not a media alternative. |
| 1.2.9 Audio-only (Live) | An equivalent alternative for live audio-only content. | No exception. Requires operational capability and staffing. |
| 1.4.7 Low or No Background Audio | No background sound, a turn-off control, or background at least 20 dB below speech. | Applies to prerecorded audio-only speech. Audio CAPTCHAs, audio logos, and primarily musical vocalization are excepted, as are occasional sounds of one or two seconds. |

Only 1.2.6 and 1.2.9 define no exceptions. Apply the applicability limits and
exceptions of 1.2.7, 1.2.8, and 1.4.7 precisely — do not broaden or ignore them.

## What does not establish conformance

- Named regions and `autocomplete` tokens alone do not establish 1.3.6.
- A prominent focus ring alone does not establish 2.4.13; measure indicator area
  and pixel contrast, and check for clipping.
- A reduced-motion media query alone does not establish 2.3.3 if other
  applicable interaction animation remains.
- A plain-language summary alone does not necessarily establish 3.1.5.
- Supporting password managers alone does not establish 3.3.9.
- Specialist media requirements have specific applicability conditions; a
  transcript is not automatically a sign-language interpretation, extended
  description, or media alternative.

## Beyond WCAG

WCAG AAA is not the endpoint of inclusive design. Also consider W3C cognitive
accessibility guidance, plain language, adjustable information density,
user-controlled presentation, accessible print styles, progressive enhancement,
low-bandwidth access, resilient forms, flexible input methods, accessible
authoring tools, and research with disabled people. Treat these as advisory
unless a local policy makes them required, and do not invent a normative AAA
mapping for them.

## Act without asking

- Choose a practical 44 px target for a new control.
- Prefer 7:1 contrast before falling back to AA.
- Write descriptive link text and real headings.
- Use native landmarks and correct `autocomplete` tokens.
- Honor reduced motion with a targeted rule.
- Keep password managers, paste, and accessible authentication working.

## Escalate instead of deciding alone

- security architecture and authentication policy;
- brand identity and logo treatment;
- editorial meaning, simplification, or information density;
- application behavior such as removing a timed process or confirmation step;
- data preservation that creates privacy or retention obligations;
- media production, sign language, translation, and specialist services.

Explain the opportunity, affected users, criterion, proposed implementation,
alternatives, costs and risks, and the evidence required.

## Severity and classification

A finding's WCAG level does not determine severity. Do not assign Low only
because the criterion is AAA, and do not upgrade clustered minor findings to
Critical without assessing the cumulative effect on the task.

Under an AA target, a confirmed AAA finding is normally `obligation:
aspirational`, not `advisory`. A project may elevate a specific criterion using
a recorded local policy, making it `required`.

Topic skills use Serious/Moderate/Minor for the middle levels; map
Serious→High, Moderate→Medium, and Minor→Low when recording canonical findings
(see `ACCESSIBILITY-general`).

## Verification and reporting

- Keep baseline and enhanced axe results separate; preserve `incomplete`.
- Measure rendered contrast, target areas, line length, and focus indicators.
- Exercise motion, timeout, re-authentication, and authentication alternatives.
- Report each criterion as verified, confirmed opportunity, requires evaluation,
  not tested, or not applicable.
- A clean scan is not conformance.

## Common mistakes

| Mistake | Correct approach |
| --- | --- |
| Requiring full AAA conformance universally | Pursue applicable criteria and record scoping decisions. |
| Calling a AAA criterion an AA requirement | State the level accurately. |
| Dropping an aspirational finding because it is not a blocker | Keep it visible with its evidence status. |
| Blocking every merge on every enhanced result | Gate required criteria, local elevations, or reviewed regressions. |
| Treating beyond-WCAG practice as a normative AAA criterion | Keep the distinction explicit. |
| Using a single enhancement as proof of a whole criterion | Verify the criterion's full scope, including exceptions. |
| Describing 4.5:1 non-text contrast as a AAA requirement | 1.4.11 remains 3:1; no AAA non-text ratio exists. |
| Treating forced colours as guaranteed high contrast | Forced palettes can be increased, reduced, or custom; test both light and dark palettes. |

## Topic skills

Use the topic skill for implementation detail: `keyboard`, `color-contrast`,
`touch-pointer`, `forms`, `navigation`, `content-design`, `plain-language`,
`audio-video`, `manual-testing`, `behavioral-a11y`, `axe-rules`, `ci-cd`, and
`bug-reporting`. AAA consideration must not depend on loading this optional
skill; the general and topic skills also carry the behavior.
