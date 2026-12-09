# Review answer keys

| File | Status | Used by |
|---|---|---|
| [`../key.v1.json`](../key.v1.json) | **Superseded**, archived verbatim | The original `scripts/score-review.mjs` from PR #55. Kept so the 2026-12-09 automatic scores remain reproducible. |
| [`../key.json`](../key.json) | **Current** | `scripts/score-review.mjs` v2 and `scripts/reassess-review.mjs`. |

`key.v1.json` is a byte-for-byte copy of the file introduced by PR #55. Do not
edit it. Its keyword matching is retained only as historical evidence of the
original methodology.

`key.json` is authoritative for v2 scoring. It contains the defect families,
occurrences, applicability conditions, acceptable and misleading diagnoses, and
acceptable and harmful repairs. Matching still uses selected text signals, but
only within the relevant field and only after the selector and diagnosis have
been assessed independently. A finding never receives credit because a keyword
appears somewhere in the response.
