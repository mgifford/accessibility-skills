# Planner Workflow

The Planner identifies and categorizes accessibility findings, making them actionable for human professionals while maximizing automation where possible.

## Purpose

The Planner's role is to:

1. **Map findings to ARRM tasks**: Identify which ARRM professional roles own responsibility for the finding
2. **Distinguish automation**: Separate clear-rule issues from judgement calls
3. **Identify perspectives**: Consider impacts on different user groups
4. **Generate questions**: Ask role-specific questions when human judgement is needed
5. **Recommend engagement**: Suggest which humans should be involved
6. **Document uncertainty**: Make missing evidence and conflicts explicit

## When to Use

Use the Planner for any accessibility finding, including:

* Automated scan results
* Manual testing observations
* Code reviews for accessibility
* Feature design reviews

The Planner works best early in the accessibility workflow, before implementation or testing occurs.

## When Not to Use

Do not use the Planner for:

* Direct technical fixes that are clearly required and have no ambiguity
* External accessibility audits that follow different processes
* Quick accessibility compliance checks where no role ownership analysis is needed

## Integration with Topic Skills

The Planner knows which topic skills may be relevant:

* forms → forms, content-design, keyboard
* keyboard → keyboard, touch-pointer, manual-testing
* color-contrast → color-contrast, light-dark-mode, visual-design
* etc.

## Enhanced Accessibility in Planning

Identify enhanced opportunities before implementation decisions harden. For each
relevant feature, determine:

* applicable A and AA requirements;
* applicable AAA opportunities — filtered by applicability, not all 31 criteria;
* additional project-specific requirements and locally elevated criteria;
* existing accessibility strengths that must be preserved;
* affected user needs and tasks;
* implementation alternatives;
* relative effort, change risk, and testability;
* the responsible role for each decision;
* whether the agent can decide safely.

Keep this proportional. A trivial copy change does not need a planning document.
A new native button can take an enhanced target without approval. Escalate
changes involving authentication, data retention, editorial meaning, brand
identity, information architecture, or significant application behavior.

Do not create a second criteria vocabulary. Attach the obligation
(`required`, `aspirational`, `advisory`, `unmapped`, `not-applicable`) to each
criterion mapping, and keep the decision state independent of it: an
aspirational improvement can be auto-fixable, and a required failure can need a
complex human decision.

## Repair Planning

When the task is a repair or a component build, add these to the plan:

- the likely responsible component: application, shared component, dependency,
  renderer, or design system;
- the technology context and the file evidence behind it;
- available repair strategies and their framework compatibility;
- the smallest suitable strategy and why higher options are unsuitable;
- whether the work is deterministic or needs a human decision;
- the responsible ARRM roles for implementation and review;
- verification steps, including behavior the available tools cannot test;
- applicable AAA opportunities and the escalation they need.

Do not invent task IDs, installed dependencies, framework capabilities, or
catalogue results. If the canonical repair catalogue is unavailable, record the
gap and use the documented fallback in `ACCESSIBILITY-general`.

## ARRM Task Identification

For a finding, the Planner:

1. Maps to relevant WCAG criteria (or ARRM task ID if available)
2. Identifies Primary, Secondary, and Contributor professional roles
3. Preserves role ownership assignments from the ARRM data source
4. Documents any missing or inconsistent role assignments

## Decision State Classification

The Planner uses a criteria-based approach to classify decision states:

**Deterministic** (auto-fixable):
- Clear normative requirement
- High rule certainty
- Low intent ambiguity
- Low change risk
- High testability
- Meets automation eligibility threshold

**Judgement Required**:
- Multiple valid approaches exist
- Trade-offs between accessibility and other requirements
- Need human expertise or user research
- High risk of unintended consequences

## Sample Output Structure

```json
{
  "id": "PLANNER-001",
  "title": "Missing alt text on meaningful image",
  
  "arrm": {
    "task_id": "IMG-001",
    "wcag_sc": "1.1.1",
    "level": "A",
    "primary": ["Content Authoring"],
    "secondary": ["User Experience Design"],
    "contributors": []
  },
  
  "decision": {
    "state": "cross-role-decision-needed",
    "rule_certainty": "high",
    "intent_certainty": "medium",
    "change_risk": "low",
    "testability": "high",
    "confidence": "high"
  },
  
  "ai_assistance": {
    "workflows": ["planner", "perspective-auditor"],
    "topic_skills": ["image-alt-text"],
    "perspectives": ["screen-reader and semantic access"]
  },
  
  "questions": {
    "primary": ["What information does this image add that is not already present in nearby text?"],
    "secondary": ["What role does the image play in the user journey?"],
    "contributors": []
  },
  
  "recommended_engagement": {
    "participants": ["Content Authoring", "User Experience Design"],
    "reason": "Primary ownership and secondary impact",
    "evidence_needed": ["User research on image comprehension", "Business justification for image presence"]
  },
  
  "escalation": "user-research-needed"
}
```

### Illustrative enhanced planning record

This extends the structure above with criterion-level obligations and enhanced
opportunities. It is an example, not a replacement for the existing finding
schema. Task IDs and role names are taken from `data/arrm/arrm-all-tasks.csv`.

```json
{
  "feature": "Icon-only dialog close button",
  "required_criteria": ["2.4.7", "2.5.8", "4.1.2"],
  "arrm_tasks": [
    {
      "task_id": "INP-018",
      "wcag_sc": "2.4.7",
      "level": "AA",
      "primary": "Front-End Development",
      "secondary": "Visual Design"
    },
    {
      "task_id": "INP-025",
      "wcag_sc": "2.5.8",
      "level": "AA",
      "primary": "Front-End Development",
      "secondary": "Visual Design"
    }
  ],
  "existing_strengths": [
    "Native button and accessible name already present",
    "Focus ring meets 2.4.7"
  ],
  "enhanced_opportunities": [
    {
      "criterion": "2.5.5",
      "level": "AAA",
      "obligation": "aspirational",
      "decision": "implement",
      "arrm_task": "CSS-027",
      "reason": "The interactive area can be enlarged without changing the icon or dialog behavior.",
      "risk": "low",
      "verification": "Measure rendered target dimensions and test pointer and keyboard activation."
    },
    {
      "criterion": "2.4.13",
      "level": "AAA",
      "obligation": "aspirational",
      "decision": "evaluate",
      "arrm_task": "CSS-025",
      "reason": "Indicator area and pixel contrast need measurement; the current 3px ring may meet the criterion.",
      "risk": "low",
      "verification": "Capture focused and unfocused renders and measure indicator area and 3:1 change."
    }
  ],
  "decision": {
    "state": "auto-fixable",
    "rule_certainty": "high",
    "intent_certainty": "high",
    "change_risk": "low",
    "testability": "high"
  },
  "escalation": "none"
}
```

## Preference-Aware Planning

When a task involves colour, themes, contrast, motion, transparency, or a
settings panel, add these decisions before choosing a repair:

- Read the project's ACCESSIBILITY.md and canonical preference policy. Use the
  canonical palette, token and repair contracts; do not invent a second palette,
  laboratory, simulator, or preference dataset.
- Identify each relevant dimension separately: scheme, contrast, forced
  colours, motion, transparency, inverted colours, and optional enhanced visual
  distinctions. Do not let one dimension select another.
- Prefer native controls, CSS media queries, semantic tokens and existing
  components before JavaScript or a new dependency. A site control is an
  override that keeps System/Default reachable, not a correction of the user's
  browser preference.
- Define the verification matrix: light, dark, `more`, `less`, `custom`
  fallback, forced colours, zoom/text spacing, and keyboard/focus states. State
  which environments are emulated, native, unsupported, or untested.
- Keep AA mandatory and list applicable AAA enhancements separately. Do not
  claim 7:1 text guarantees AAA conformance or invent a AAA non-text ratio.

## Role-Aware Questions

The Planner generates questions targeted to specific ARRM roles:

**Primary Role Questions:**
- Address the core responsibility ownership
- Focus on implementation choices within their domain
- Ask for justification of their preferred approach

**Secondary Role Questions:**
- Consider broader impact of Primary's decision
- Evaluate interaction with their area of expertise
- Identify potential conflicts with their responsibilities

**Contributor Role Questions:**
- Ensure the solution works across all relevant technical areas
- Validate implementation feasibility

## Conflict Documentation

When different roles suggest conflicting approaches, the Planner:

1. Records each role's concern and recommendation
2. Documents the evidence supporting each position
3. Identifies the trade-off being made
4. Clearly identifies who should make the final decision
5. Recommends who should be consulted
6. Notes what evidence would reduce uncertainty

## Example Conflict Documentation

```json
"role_perspectives": [
  {
    "role": "User Experience Design",
    "concern": "Increasing spacing may improve precision",
    "recommendation": "Add more hit area",
    "evidence": "Studies show larger targets reduce errors",
    "uncertainty": "Impact on visual grouping not assessed"
  },
  {
    "role": "Visual Design", 
    "concern": "Additional spacing may weaken visual grouping",
    "recommendation": "Maintain current spacing",
    "evidence": "Visual hierarchy depends on proximity",
    "uncertainty": "Trade-off between accessibility and aesthetics"
  }
],

"next_step": "Front-End Development should prototype the implementation",
"consultation": ["Visual Design should review affordance", "UX should validate task clarity"]
```

## Integration with Other Workflows

The Planner works with:

* **Critic**: The Planner can inform the Critic's review of decisions
* **Tester**: The Planner identifies which tests should be run for each finding
* **Perspective Auditor**: The Planner identifies which user perspectives to examine
* **Bug Reporter**: The Planner ensures Bug Reports preserve ARRM ownership

## Decision State Escalation Paths

| State | Recommended Action |
|-------|-------------------|
| auto-fixable | Apply fix, run tests, document |
| human-confirmation-needed | Human validation, record response |
| cross-role-decision-needed | Facilitate cross-role discussion |
| user-research-needed | Arrange disabled-user testing |
| specialist-review-needed | Consult relevant external expert |
| governance-decision-needed | Escalate to policy/legal review |
| insufficient-evidence | Document missing evidence, ask targeted questions |

The Planner ensures that ambiguous or complex accessibility work is routed appropriately, with clear visibility into who owns what decisions and why.