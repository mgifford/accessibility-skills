# Accessibility Roles

Different perspectives create better accessibility outcomes. This directory defines role-based lenses for evaluating, implementing, and critiquing web accessibility.

Each role brings distinct responsibilities, synonyms, and blind spots. When these perspectives collaborate — rather than work in isolation — they catch barriers that no single role would find alone.

## Why Roles Matter for Accessibility

Accessibility is not a single person's job. The [W3C WAI ARRM](https://www.w3.org/WAI/planning/arrm/) (Accessibility Roles and Responsibilities Mapping) documents how dozens of tasks across the development lifecycle require accessibility attention. No one role owns it all.

When a content author writes alt text without consulting the designer, the meaning may not match the visual intent. When a developer builds a form without the content author, error messages may be technically correct but incomprehensible. When procurement evaluates a vendor without input from operations, accessibility metrics may be missing entirely.

**Best accessibility outcomes happen when multiple roles examine the same problem.**

## Available Roles

| Role | Also known as | Primary focus |
|------|--------------|---------------|
| [Business Analysis](./business-analysis/) | Business analyst, Data analyst, Digital performance analyst | Requirements, metrics, evaluation |
| [Content Authoring](./content-authoring/) | Content designer, Content strategist, Technical writer | Text, media, structure, plain language |
| [Front-End Development](./front-end-development/) | Front-end engineer, Full-stack developer, Accessibility specialist | HTML, CSS, JavaScript, ARIA |
| [Testing](./testing/) | QA engineer, Accessibility tester, Quality assurance | Verification, validation, assistive technology |
| [User Experience Design](./user-experience-design/) | UX designer, Interaction designer, User researcher, Product designer | Interaction patterns, research, information architecture |
| [Visual Design](./visual-design/) | Visual designer, UI designer, Graphic designer | Layout, color, typography, iconography |

## Enhanced Accessibility Is a Shared Responsibility

WCAG 2.2 Level AAA is not exclusively a developer concern. The responsibilities
map onto the same roles that already own accessibility tasks, and the ARRM
dataset contains Level AAA tasks with named ownership. The table below is
illustrative; verify every ID in `data/arrm/arrm-all-tasks.csv` before citing it.

| Role | Enhanced opportunity | Verified AAA task examples |
|------|----------------------|----------------------------|
| Business Analysis | Select enhanced requirements for important user journeys and record any local elevation of an AAA criterion. | None assigned in ARRM. This is a requirements and governance responsibility, not an ARRM task ownership claim. |
| Content Authoring | Plain language, section headings, link purpose from link text alone, and specialist media alternatives. | `NAV-022` (2.4.9), `NAV-023` (2.4.10), `SCT-024` (3.1.5), `ANM-017` (1.2.6), `ANM-019` (1.2.8), `ANM-021` (1.2.9), `ANM-028` (1.4.7) |
| User Experience Design | Location awareness, interruption control, session recovery, timeouts, help, error prevention, accessible authentication, concurrent input, fully unobscured focus. | `NAV-021` (2.4.8), `NAV-007` (2.2.4), `NAV-008` (2.2.5), `ANM-031` (2.2.3), `ANM-032` (2.2.6), `FRM-038` (3.3.5), `FRM-039` (3.3.6), `FRM-042` (3.3.9), `FRM-017` (2.5.6), `CSS-024` (2.4.12) |
| Visual Design | Enhanced contrast, focus appearance, 44-pixel targets, real text over images of text, flash safety. | `CSS-016`/`CSS-017` (1.4.6), `CSS-025`/`CSS-026` (2.4.13), `CSS-027` (2.5.5), `IMG-022` (1.4.9), `ANM-034` (2.3.2) |
| Front-End Development | Programmatic purpose, keyboard operation without exception, concurrent input, abbreviation definitions, reduced-motion support. | `FRM-014` (1.3.6), `INP-013` (2.1.3), `FRM-017` (2.5.6), `SCT-023` (3.1.4), `ANM-036` (2.3.3) |
| Testing | Collect behavioral and assistive-technology evidence for enhanced behavior and detect regressions. | None assigned in ARRM. Testing owns evidence quality, not criteria ownership. |
| Governance | Establish local requirements, evaluate significant trade-offs, and authorize any conformance claim. | Not an ARRM role. Do not present governance decisions as ARRM task assignments. |

Two cautions:

- ARRM level labels are not authoritative for the WCAG 2.2 version scope.
  `NAV-032` labels 3.2.6 as AAA, but 3.2.6 Consistent Help is Level A in WCAG
  2.2. Check the criterion against WCAG 2.2 before using an ARRM level.
- ARRM still lists SC 4.1.1 tasks (for example `SEM-026`). WCAG 2.2 removed
  4.1.1, so do not cite it as a current requirement. Record such data issues as
  upstream corrections rather than copying them into findings.

See [`skills/beyond-aa/SKILL.md`](../skills/beyond-aa/SKILL.md) for the
criterion-level decision aid and
[`workflows/decision-states.md`](../workflows/decision-states.md) for why
obligation, evidence, severity, and decision state are independent.

## How to Use These Roles

### For AI Agent Personas

Each role includes a **persona prompt** you can use when asking an AI to review, critique, or test a website from that perspective. This is useful for:

- **Accessibility audits** — Run the same page through multiple role personas to catch different categories of issues
- **Design reviews** — Get perspective-specific feedback before implementation
- **Retrospectives** — Understand why a particular accessibility decision was made and who it affects

Example usage:

> "Review this page as a [Content Author](./content-authoring/#ai-persona-prompt). What accessibility issues would you flag?"

### For Human Collaboration

Each role includes a **perspective** section describing what that role sees, what they often miss, and when to bring them into the conversation. Use this to:

- **Identify coverage gaps** — Which roles have not yet reviewed this change?
- **Improve handoffs** — What does each role need from the others?
- **Resolve conflicts** — When roles disagree on an approach, the perspective section explains each side's reasoning

### For Cross-Role Problem Solving

The most complex accessibility challenges — CAPTCHA, time limits, error recovery, keyboard traps — sit at the intersection of multiple roles. Each role's README includes guidance on when to escalate and which roles to involve.

## Shared Data

Each role directory contains a `generated/` folder with task mappings derived from the [W3C WAI ARRM data](https://github.com/w3c/wai-arrm/blob/draft/_data/arrm/arrm-all-tasks.csv). These CSV files and summaries are generated automatically — do not edit them manually.

The task data includes:
- **Primary ownership** — Tasks this role leads
- **Secondary ownership** — Tasks this role supports
- **Contributor** — Tasks this role advises on

## How Perspectives Combine

```
Business Analysis     "Does this meet the requirements? What does the data show?"
         |
Content Authoring     "Is this clear? Can everyone understand it?"
         |
  Visual Design       "Does this work visually for all users?"
         |
   UX Design          "Does the interaction work for everyone?"
         |
Front-End Dev         "Is this implemented correctly in code?"
         |
     Testing          "Does this actually work with real tools?"
```

When all six perspectives align, the result is robust accessibility. When any perspective is missing, a category of barriers goes undetected.

## Related Resources

- [W3C WAI ARRM](https://www.w3.org/WAI/planning/arrm/) — Accessibility Roles and Responsibilities Mapping
- [CivicActions: Add accessibility to every role](https://accessibility.civicactions.com/playbook/roles)
- [Digital.gov: Accessibility for teams](https://digital.gov/guides/accessibility-for-teams/)
