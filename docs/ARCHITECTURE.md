# Role-Aware Accessibility Workflow Architecture

## Overview

This document describes the role-aware accessibility workflow architecture for `mgifford/accessibility-skills`.

The system provides a framework for making accessibility decisions that respect professional roles, minimize unnecessary AI intervention, and ensure human accountability.

## Core Concept

**W3C WAI ARRM (Accessibility Roles and Responsibilities Mapping)** provides the authoritative source for which professional roles own different accessibility tasks. This system incorporates that mapping to guide AI assistance.

## Structure

```
accessibility-skills/
├── skills/                 # Topic-specific accessibility knowledge
├── roles/                  # Human professional roles derived from ARRM
│   ├── content-authoring/  # README.md + generated/ task indexes
│   ├── front-end-development/
│   ├── user-experience-design/
│   ├── visual-design/
│   ├── testing/
│   └── business-analysis/
├── ai-workflows/
│   ├── planner/            # Identifies tasks, roles, and enhanced opportunities
│   └── critic/             # Reviews decisions and evidence
├── perspectives/           # Disability and situational access lenses
├── data/arrm/              # ARRM task CSV (source for generated indexes)
├── workflows/              # End-to-end process and decision states
└── evals/                  # Evaluation scenarios and response assertions
```

The planner and critic are implemented as skills. Tester, perspective-auditor,
and bug-reporter are documented workflow responsibilities rather than separate
skill directories; the perspective definitions exist, but the automated auditor
does not.

## Roles Directory

Each role directory contains:

1. **README.md** - Curated role definition, perspective, and collaboration guidance
2. **generated/** - Task indexes generated from the ARRM dataset, including
   `task-summary.md` and the primary/secondary/contributor CSV files

The generator writes into `generated/` and must not overwrite the curated
`README.md`. Regenerate with `npm run generate:arrm-roles`; verify with
`npm run check:arrm-roles`.

## ARRM Task Mapping

ARRM task data is available in the W3C WAI ARRM project:

- **Source**: https://github.com/w3c/wai-arrm/blob/draft/_data/arrm/arrm-all-tasks.csv
- **Format**: CSV with task-level role ownership information

This repository provides role-specific indexes derived from that data. Generated files are prefixed with `derived-from-arrm-` to indicate they are not meant for manual editing.

## Decision States

The system supports seven decision states for classifying accessibility work:

1. **auto-fixable** - Clear technical violation, low risk, can be automated
2. **human-confirmation-needed** - Requires human validation of unambiguous requirement
3. **cross-role-decision-needed** - Multiple roles involved, requires consensus
4. **user-research-needed** - Requires direct input from disabled users
5. **specialist-review-needed** - Requires external expertise
6. **governance-decision-needed** - Requires policy, legal, or security review
7. **insufficient-evidence** - Cannot determine due to missing information

## AI Workflows

Each AI workflow has specific purposes:

### Planner
- Maps findings to ARRM tasks and professional roles
- Distinguishes deterministic from judgement-call work
- Generates role-specific questions when needed
- Recommends human participants and escalation paths

### Critic
- Reviews plans and implementations
- Identifies missing professional perspectives
- Challenges unsupported assumptions
- Determines if perspective audits are needed

### Tester
- Collects reproducible evidence
- Runs automated accessibility checks
- Verifies keyboard behaviour and focus handling
- Documents test conditions and limitations

### Perspective Auditor
- Examines impacts for specific user groups
- Makes uncertainty explicit
- Recommends disabled-user research
- Provides questions for specialist review

### Bug Reporter
- Converts evidence to structured findings
- Preserves ARRM ownership assignments
- Distinguishes automatic fixes from cross-role decisions

## Enhanced Accessibility

WCAG 2.2 Level AA is the required baseline; applicable Level AAA criteria are a
stretch goal and are considered by default. The behaviour is distributed, not
concentrated in one optional skill:

| Layer | Responsibility |
|---|---|
| `skills/ACCESSIBILITY-general` | Sets the AA baseline, the enhanced defaults, the four-way decision model, and regression protection. |
| Topic skills | Carry the concrete implementation and assessment behavior for their area. |
| `skills/beyond-aa` | Optional cross-cutting decision aid for comprehensive reviews, design-system planning, and trade-offs. |
| Planner | Identifies applicable AAA opportunities, obligation, risk, testability, and decision owners before implementation. |
| Critic | Checks required findings, enhanced improvements, preservation of strengths, evidence, escalation, and conformance claims. |
| `bug-reporting` + finding schema | Keeps obligation, evidence status, severity, lifecycle, and decision state independent. |
| `ACCESSIBILITY.md` repair catalogue | Canonical repair records; external and not bundled here. |
| `ACCESSIBILITY-general` repair workflow | Technology context, conditional retrieval, repair hierarchy, verification. |
| `skills/upstream-first` | Decides whether the responsible fix is local, an installed capability, or upstream. |

A project does not have to claim or achieve full Level AAA conformance. A
criterion can be elevated to a local requirement; record the policy basis when it
is. Satisfying individual criteria never establishes Level AAA conformance.

## Preference Ownership

Preference guidance is distributed and deliberately does not create a second
policy, palette, laboratory, observatory, or simulator.

| Capability | Owner |
|---|---|
| Preference policy, contrast rules, precedence, browser support, system colours, colour-vision analysis | `ACCESSIBILITY.md` (`examples/preferences/`) |
| Semantic palette contracts, laboratory, System Colour Observatory, CVD data | `ACCESSIBILITY.md`; linked, never copied |
| Topic procedure: contrast measurement | `skills/color-contrast` |
| Topic procedure: light/dark implementation and system/native theme controls | `skills/light-dark-mode` |
| Topic procedure: preference discovery, controls, persistence, privacy, enhanced distinctions | `skills/user-personalization` |
| Cross-cutting routing and AA/AAA boundary | `skills/ACCESSIBILITY-general`, `skills/beyond-aa` |
| Chart/SVG non-colour cues and forced-colours behaviour | `skills/charts-graphs`, `skills/svg` |
| Planning and review of preference states | `ai-workflows/planner`, `ai-workflows/critic` |
| Synchronization and evaluation | `scripts/sync.mjs`, `scripts/compare-evals.mjs`, `evals/` |

No dedicated preference skill is added. The existing four skills express the
workflow; a new skill would duplicate the canonical policy and increase routing
cost without independent behaviour. Revisit only with evidence that a distinct
workflow cannot be expressed in these skills.

## Repair Selection

Repair selection is distributed rather than owned by one skill. The general
skill discovers technology context, retrieves canonical patterns only when a
published catalogue is available, and applies the hierarchy; topic skills carry
the implementation; `upstream-first` decides ownership; the planner and critic
review compatibility, evidence, and escalation.

No repair catalogue, WCAG mapping database, findings schema, or scanning engine
is duplicated here. A dedicated `repair-selection` skill was considered and
rejected for this phase because the workflow is cross-cutting and no evaluation
has shown that an extra skill improves outcomes. See
[Context-Aware Repair Integration](./REPAIR_INTEGRATION.md).

## Perspectives

Each perspective represents a disability-related or situational access lens:

- **screen-reader and semantic access**
- **keyboard and motor access**
- **magnification and reflow**
- **cognitive and neurodivergent access**
- **auditory access**
- **environmental contrast**
- **vestibular and motion access**

### Implemented: Perspective Definitions

The `perspectives/` directory contains compact, agent-actionable definitions for each of the seven perspectives. These definitions provide:

- Scope and common barriers
- Relevant topic skills to load
- Questions to ask during review
- Evidence that can be gathered automatically vs. manually
- When direct research with disabled users is needed
- Common false assumptions
- Limitations of AI analysis
- Escalation triggers

**These definitions are inputs.** They are structured checklists that humans and the future Perspective Auditor will use. They are not the auditor itself.

### Not Yet Implemented: Perspective Auditor Workflow

The Perspective Auditor AI workflow (described in `ai-workflows/README.md`) will apply these perspective definitions to examine impacts for specific user groups. Today, humans use the perspective definitions directly. The workflow is designed but not yet built.

Key distinction: the perspective definitions (inputs) exist; the automated auditor (workflow) does not.

## Evidence Requirements

The system requires structured evidence for all findings:

1. **Core finding information** (ID, title, ARRM mapping)
2. **Decision state and confidence assessment**
3. **Role perspectives and recommendations**
4. **Evidence and reproduction steps**
5. **Required human actions and escalation paths**

## Integration with Existing Skills

This architecture integrates with the existing skills/ directory:

- Each AI workflow knows which topic skills are relevant
- Topic skills provide detailed guidance for specific accessibility domains
- AI workflows respect topic skill guidance while maintaining role ownership

## Automation Decision Model

For each finding, the system evaluates:

1. **Rule certainty** - Is there a clear normative, technical, or repository-specific requirement?
2. **Intent certainty** - Is the intended meaning or interaction understood?
3. **Change risk** - Could the change alter meaning, workflow, policy, visual hierarchy, content, or user expectations?
4. **Testability** - Can the result be reliably verified?

**Rule**: High rule certainty + high intent certainty + low change risk + high testability = eligible for automation

## Accountability Principles

1. **Human roles retain accountability** for accessibility decisions
2. **AI assists but does not own** accessibility responsibilities
3. **Conflicts between roles** are documented and visible
4. **Uncertain work** is escalated appropriately
5. **Evidence** is preserved for human interpretation

## Next Steps

1. ~~Reference ARRM CSV data source~~ — Done (data in `data/arrm/`)
2. ~~Implement task-to-role indexing mechanism~~ — Done (generated role indexes)
3. ~~Create evaluation framework~~ — Done (fixtures in `evals/`)
4. ~~Test with the three fixtures~~ — Done (positive tabindex, chart alternative, auth flow)
5. ~~Ensure existing validation passes~~ — Done (`npm run validate:evals`)
6. Build Perspective Auditor workflow using the existing perspective definitions
7. Integrate perspective auditor output with Bug Reporter
8. Add perspective-specific evaluation fixtures beyond rejection tests

## References

- [W3C WAI ARRM Project](https://github.com/w3c/wai-arrm)
- [zivtech/accessibility-skills](https://github.com/zivtech/accessibility-skills) - Planner, Critic, Tester, Perspective Audit, Bug Reporting workflow model inspiration