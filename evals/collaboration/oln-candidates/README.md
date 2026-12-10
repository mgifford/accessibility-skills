# OLN candidate records (staged, not published)

These are public-safe candidate records for the Open Learning Network. They are
**staged**, not published. They use the existing OLN record shape and must go
through OLN's normal review before publication.

- `review_status` is `pending`.
- `needs_review` is `true`.
- `verification` is `unverified` unless a named human has checked the record.
- No private CivicActions material, private reviewer instructions, credentials,
  or unpublished evaluation records are included.
- Repository paths point at this working tree. Replace them with a public commit
  URL after review and merge.

The records are not a new archive. They are drafts for OLN, which owns reviewed
knowledge publication.

Files:

- [`executed-evidence-lesson.json`](./executed-evidence-lesson.json) — what the
  dialog mutation evaluation supports and does not support.
- [`factorial-experiment-question.json`](./factorial-experiment-question.json) —
  the open question about accessibility guidance versus executed-evidence
  discipline.

Validate the staged shape with:

```bash
node tests/test-oln-candidates.mjs
```
