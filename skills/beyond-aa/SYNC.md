# Sync Metadata

```yaml
canonical_source: examples/BEYOND_AA_BEST_PRACTICES.md
last_synced_commit: "438f8744a34a7634f2b7c946aeda9c22af69c281"
last_synced_date: "2026-12-09"
last_reviewed_commit: "438f8744a34a7634f2b7c946aeda9c22af69c281"
review_decision: updated
skill_maintainer: ""
notes: >
  New optional decision-aid skill created from the canonical Beyond AA guide
  in its first merged revision. It deliberately distils the 31 criteria into
  defaults, decisions, specialist investments, escalation and reporting rules;
  it is not a copy of the canonical guide. AAA consideration also remains in
  the general and topic skills, so this skill is not a required entry point.
```

## Review history

- 2026-12-08 created from `examples/BEYOND_AA_BEST_PRACTICES.md` at
  `0248c310f62f87815a16e7adbb20f454c8594fec`. Initial review recorded as
  `update`; the formatting divergence is intentional.
- 2026-12-09 reviewed ca678911f625c7e783866a1e90d70ba802875f95: updated - Reviewed the canonical guide against WCAG 2.2. Corrected abbreviated requirements for 2.2.3, 2.4.9, 2.4.13, 2.5.6, 3.2.5 and 3.3.9; added specialist-media applicability and explicit non-conformance limits.
- 2026-12-09 reviewed ca678911f625c7e783866a1e90d70ba802875f95: updated - Reviewed canonical guide sections on criteria, limits, and accessibility beyond WCAG. Added the advisory beyond-WCAG list and kept it distinct from normative AAA requirements.
- 2026-12-09 reviewed 438f8744a34a7634f2b7c946aeda9c22af69c281: updated - Updated: prefers-contrast: more as the enhanced trigger; no normative AAA non-text ratio; forced-colours and system-colour caveats.

## How to Update This Skill

1. Run `npm run sync:status`.
2. Review `npm run sync:diff -- --skill beyond-aa`.
3. Update only the defaults, decisions, or reporting rules that changed.
4. Record the decision with `npm run sync:review -- --skill beyond-aa --decision <update|no-update|divergence|defer> --note "..."`.
5. Run `npm run sync:validate`.
