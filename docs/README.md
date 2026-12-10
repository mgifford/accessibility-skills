# Project Documentation

This directory contains documentation about how the skills repository is
maintained and how it relates to `ACCESSIBILITY.md`.

- [Operating model](./OPERATING_MODEL.md) — ownership, review outcomes, and
  cross-repository principles.
- [Synchronization workflow](./SYNC_WORKFLOW.md) — local commands, discovery,
  review decisions, and pull request order.
- [Context-aware repair integration](./REPAIR_INTEGRATION.md) — catalogue
  status, retrieval, boundaries, offline behavior, and synchronization
  activation.
- [Architecture](./ARCHITECTURE.md) — role-aware workflow structure and
  direction.
- [Role curation guide](./ROLE-CURATION_GUIDE.md) — how role and task mappings
  are curated.
- [AI-assisted accessibility audits guide](./AI_AUDIT_GUIDE.md) — when to use
  skills versus scanners during an audit.
- [Cloudflare model execution](./CLOUDFLARE_MODEL_EXECUTION.md) — Workers AI,
  AI Gateway rate limits, cost controls, and the mock-tested adapter.
- [AI usage and provenance](./AI_USAGE.md) — runtime, development, and
  evaluation AI, with verification labels.
- [Real model execution](./REAL_MODEL_EXECUTION.md) — headless DSH setup,
  launcher, security, and troubleshooting for `compare:evals`.
- [Evaluating agent accessibility](./EVALUATING_AGENT_ACCESSIBILITY.md) —
  evaluation levels, comparative conditions, review scoring, rendered checks,
  and reporting limits.
- [Engineering evaluation framework](./ENGINEERING_EVALUATION_FRAMEWORK.md) — realistic scenarios, contracts, expectation coverage, behaviour and release evaluation.
- [Engineering evidence exchange](./ENGINEERING_EVIDENCE_EXCHANGE.md) — reference-only interfaces to Open Scans, WCAG Spine, Design System Lab, Core Lab and OpenACR.
- [ACCESSIBILITY.md recommendations](./ACCESSIBILITY_MD_RECOMMENDATIONS.md) — proposals for upstream review, not changes.
- [Evidence levels](./EVIDENCE_LEVELS.md) — observation and remediation levels,
  required evidence, and the evaluation-record validator.
- [Accessibility invariants](./ACCESSIBILITY_INVARIANTS.md) — illustrative
  properties to preserve across a change, with scenario selection.
- [Mutation evaluation](./MUTATION_EVALUATION.md) — the executed dialog
  focus-restoration before/after/reverse-mutation result.
- [Factorial experiment](./FACTORIAL_EXPERIMENT.md) — the separate 2×2
  accessibility-guidance × executed-evidence design.
- [Factorial pilot results](./FACTORIAL_PILOT_RESULTS.md) — the exploratory
  dialog repair run, its discarded contaminated round, and its limits.
- [External method review](./EXTERNAL_METHOD_REVIEW.md) — public capability
  comparison, attribution and licensing boundaries.
- [Evaluation gap analysis](./EVALUATION_GAP_ANALYSIS.md) — what exists, what
  needs correction, what is reusable, what is missing, and what should stay
  outside this repository (dated 2026-12-09).
- [Review adjudication](../evals/review/ADJUDICATION.md) — the human decision
  queue, vocabulary, validation rules and status for the review track.
- [Record a Goose Sighting planted defects](../evals/labs/record-a-goose-sighting/README.md)
  — canonical `a11y/pattern/v1` and `a11y/occurrence/v1` fingerprints for the
  deliberate issues, plus engine caught/missed/unplanned classification.
- [React form repair evaluation](./REACT_FORM_EVALUATION_RESULTS.md) — a
  ceiling-result A–E run with react-hook-form and catalogue traceability.
- [Evaluation reports](../reports/README.md) — model/run registry,
  dashboard, and the evidence boundary.
- [Page-level evaluation](./PAGE_EVALS.md) — rendered generation and
  repair-precision cases, model-response workflow, and upstream handoff.
- [Handover](./HANDOVER.md) — current state, open PR, reproduction, decisions
  and next-owner checklist.
- [Collaboration handover](./COLLABORATION_HANDOVER.md) — revisions reviewed,
  evidence results, limitations, and decisions requiring approval.
- [Lessons learned](./LESSONS_LEARNED.md) — dated records of corrections,
  sync pitfalls, and unverified claims.
- [Repair-selection evaluation](./REPAIR_EVALUATION_RESULTS.md) — a Drupal 11
  dialog pilot with A/D conditions, discarded runs, and limitations.
- [Agent evaluation results](./AGENT_EVALUATION_RESULTS.md) — one exploratory
  icon-button comparison across conditions A–E, with its limitations.
- [Project learnings](./LEARNINGS.md) — durable maintenance lessons from this
  work, including retirement and data-quality findings.
- [Retirement readiness review](./RETIREMENT_READINESS.md) — historical evidence,
  the withdrawn archive recommendation, and the maintainer decision that is
  still required.

For the installable skills, see [`../skills/`](../skills/). For evaluation
fixtures, see [`../evals/`](../evals/). The root
[`README.md`](../README.md) is the installation and contribution entry point.
