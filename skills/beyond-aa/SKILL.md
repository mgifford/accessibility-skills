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

## Category 1: preferred defaults

Implement these during ordinary work unless there is a concrete reason not to.

| Criterion | Default |
| --- | --- |
| 1.3.6 Identify Purpose | Native landmarks, named repeated regions, `autocomplete` tokens, named icons. |
| 1.4.6 Contrast (Enhanced) | 7:1 normal text; 4.5:1 large text, in every theme and state. |
| 1.4.9 Images of Text (No Exception) | Real text; reserve images of text for decoration or essential presentation. |
| 2.1.3 Keyboard (No Exception) | Every function keyboard operable, including drag, media, and canvas. |
| 2.2.3 No Timing | Remove non-essential limits; explain essential ones. |
| 2.3.2 Three Flashes | No content flashing more than three times per second. |
| 2.3.3 Animation from Interactions | Non-essential interaction motion can be disabled. |
| 2.4.8 Location | Breadcrumbs, step state, `aria-current`. |
| 2.4.9 Link Purpose (Link Only) | Link text makes sense on its own where practical. |
| 2.4.10 Section Headings | Descriptive real headings organise content. |
| 2.4.12 Focus Not Obscured (Enhanced) | No part of the focused component is hidden by author content. |
| 2.4.13 Focus Appearance | Indicator area and a 3:1 focused/unfocused pixel change. |
| 2.5.5 Target Size (Enhanced) | 44 by 44 CSS pixels, respecting the defined exceptions. |
| 2.5.6 Concurrent Input Mechanisms | Keyboard, touch, pointer, and speech available together. |
| 3.1.3 Unusual Words | Define jargon and restricted terms. |
| 3.1.4 Abbreviations | Expand on first use; keep a glossary. |
| 3.2.5 Change on Request | No unexpected context change; allow automatic changes to be turned off. |

## Category 2: contextual decisions

Raise these when the relevant feature is designed or changed.

| Criterion | Decision to raise |
| --- | --- |
| 1.4.8 Visual Presentation | A mechanism for colours, width, spacing, alignment, and 200% resize. |
| 2.2.4 Interruptions | Postpone or suppress non-emergency interruptions. |
| 2.2.5 Re-authenticating | Preserve safely storable work across session expiry. |
| 2.2.6 Timeouts | Warn about data-loss inactivity, or preserve data for more than 20 hours. |
| 3.1.5 Reading Level | Supplemental or simpler content above lower secondary education. |
| 3.1.6 Pronunciation | A mechanism where meaning depends on pronunciation. |
| 3.3.5 Help | Context-sensitive help at the point of need. |
| 3.3.6 Error Prevention (All) | Reversible, checked with correction, or reviewable and confirmable. |
| 3.3.9 Accessible Authentication (Enhanced) | No cognitive function test unless an alternative or assistance mechanism exists. |

## Category 3: specialist investments

Identify during planning; these need production resources or specialist review.

| Criterion | Requirement |
| --- | --- |
| 1.2.6 Sign Language (Prerecorded) | Sign-language interpretation for applicable prerecorded audio. |
| 1.2.7 Extended Audio Description (Prerecorded) | Extended description where pauses are insufficient. |
| 1.2.8 Media Alternative (Prerecorded) | A complete alternative for applicable prerecorded media. |
| 1.2.9 Audio-only (Live) | An equivalent alternative for live audio-only content. |
| 1.4.7 Low or No Background Audio | No background, a turn-off control, or 20 dB below speech. |

These criteria have no "we chose not to produce it" exception.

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

## Topic skills

Use the topic skill for implementation detail: `keyboard`, `color-contrast`,
`touch-pointer`, `forms`, `navigation`, `content-design`, `plain-language`,
`audio-video`, `manual-testing`, `behavioral-a11y`, `axe-rules`, `ci-cd`, and
`bug-reporting`. AAA consideration must not depend on loading this optional
skill; the general and topic skills also carry the behavior.
