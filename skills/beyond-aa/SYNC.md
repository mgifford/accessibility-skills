# Sync Metadata

```yaml
canonical_source: examples/BEYOND_AA_BEST_PRACTICES.md
last_synced_commit: "0248c310f62f87815a16e7adbb20f454c8594fec"
last_synced_date: "2026-12-08"
last_reviewed_commit: "0248c310f62f87815a16e7adbb20f454c8594fec"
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

## How to Update This Skill

1. Run `npm run sync:status`.
2. Review `npm run sync:diff -- --skill beyond-aa`.
3. Update only the defaults, decisions, or reporting rules that changed.
4. Record the decision with `npm run sync:review -- --skill beyond-aa --decision <update|no-update|divergence|defer> --note "..."`.
5. Run `npm run sync:validate`.
