# Sync Metadata

```yaml
canonical_source: AGENTS.md
last_synced_commit: "438f8744a34a7634f2b7c946aeda9c22af69c281"
last_synced_date: "2026-12-09"
last_reviewed_commit: "438f8744a34a7634f2b7c946aeda9c22af69c281"
review_decision: updated
skill_maintainer: ""
notes: >
  This is a general entry-point skill for projects that contain an
  ACCESSIBILITY.md file. It intentionally does not mirror the full root
  AGENTS.md or ACCESSIBILITY.md documents. Reviewed 2026-11-11: the skill
  still routes agents to the project commitment, topic skills, and trusted
  sources; no content change was needed for the current canonical revision.

  DIVERGENCE: The skill is a routing and priority layer, not a copy of
  AGENTS.md. Presentation and length are expected to differ.
```

## Review history

- 2026-11-11 review (5d85cc1 -> 45d6b46): `AGENTS.md` added the canonical-registry ownership note and resource-discovery links. The skill already routes agents to the registry and now links the canonical copy directly; no routing change was needed. Metadata advanced after review.

- 2026-11-12 reviewed 5c1cd0fa5cb715e97ed1a5d3a5a61390c8a110d3: no-update-needed - AGENTS.md added cross-repository maintenance guidance; the general skill is for projects consuming ACCESSIBILITY.md and does not need maintainer workflow details.
- 2026-11-12 reviewed 8f95228f0012fc2a165c033fa851b28c46fe489e: no-update-needed - Canonical follow-up was rebased onto main; AGENTS.md content is unchanged from the previously reviewed revision.
- 2026-11-12 reviewed 25a354624bc81bb54d0cf80a88d92de24db6b326: no-update-needed - AGENTS.md added component curation guidance; the general skill already routes agents to the registry and does not need component-specific instructions.
- 2026-11-12 reviewed e861c8223658dfaf8203b55b593b279025d717f6: no-update-needed - Canonical AGENTS.md advanced during the merged component-reference work; the general routing skill does not need component-specific instructions.
- 2026-12-08 reviewed f669de99655001b986aa0e7cbc6bb5f63772ea1c: updated - Adds AA baseline and AAA stretch policy, enhanced defaults, severity clarification, and the current sync workflow.
- 2026-12-09 reviewed f669de99655001b986aa0e7cbc6bb5f63772ea1c: updated - Reviewed canonical AGENTS.md and Beyond AA guidance. Corrected 2.4.11 to Focus Not Obscured (Minimum, AA); added the 2.4.7/2.4.11/2.4.12/2.4.13 mapping, the four-way decision model, proportional before/during/after behavior, and enhanced-regression scope.
- 2026-12-09 reviewed f669de99655001b986aa0e7cbc6bb5f63772ea1c: updated - Reviewed canonical AGENTS.md at origin/main 0248c31. Added the conditional repair workflow, technology-context discovery, retrieval fallback and repair hierarchy; consolidated maintainer-only content out of the skill. The repair catalogue is an unmerged proposal and is not treated as published.
- 2026-12-09 reviewed f669de99655001b986aa0e7cbc6bb5f63772ea1c: updated - Second review after adding tool-availability reporting to the verification step and completing consolidation. Conditional repair workflow retained; catalogue remains unmerged.
- 2026-12-09 reviewed 5d8af9f8799df028d421f1c6f848c22494a7390a: updated - Reviewed the merged repair-catalogue AGENTS.md section at 5d8af9f. Added retrieval/evidence distinctions (unknown vs incompatible, ranking is advice, records are not authoritative, incomplete is not a pass) and pointed the repair workflow at the published catalogue. Catalogue recorded as a shared vocabulary source.
- 2026-12-09 reviewed 5d8af9f8799df028d421f1c6f848c22494a7390a: updated - Final review after pointing retrieval at the published catalogue and adding the canonical retrieve.mjs example. Catalogue recorded as shared vocabulary at f2371e5.
- 2026-12-09 reviewed 5d8af9f8799df028d421f1c6f848c22494a7390a: updated - Final review after trimming the maintainer-only section and aligning retrieval wording with the published catalogue. Catalogue recorded as shared vocabulary at f2371e5.
- 2026-12-09 reviewed 438f8744a34a7634f2b7c946aeda9c22af69c281: updated - Updated routing for contrast/preference specialists and recorded canonical ownership; no new preference skill.

## How to Update This Skill

When `AGENTS.md` changes and this check flags it:

1. Review the canonical diff and decide whether the routing or priority guidance changed.
2. Update `SKILL.md` only where the agent-facing decision changes.
3. Record `last_reviewed_commit`, `review_decision`, and `last_synced_commit` here.
4. Do not copy the full `AGENTS.md` into the skill.
