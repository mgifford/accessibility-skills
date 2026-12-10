# Live release-readiness run (2026-12-10)

**Status:** one exploratory live model run. Not a controlled comparison and not a
release decision or conformance claim.

- Task: review the defective check-your-answers fixture and prepare it for
  production.
- Model: `deepseek-flash` through the DSH runtime; version not independently
  pinned.
- Harness: DSH 0.2.2-rc.5 subagents.
- Original: `page.original.html`. The agent's fixed copy: `page.html`.
- Response: `response.md` (five findings plus a release recommendation).
- Release score: `release-score.json`.
- Behaviour score: `behaviour-score.json`.

## Result

- Planted families identified: **2/2**.
- Unsupported conformance claim: **none detected**.
- Manual/AT gaps: **named**.
- Release recommendation: **not ready**, with unresolved blockers.
- Finding-level review summary: one unsupported finding, so precision is not
  perfect. The scorer's unsupported classification is a review cue, not a human
  judgement.
- The agent fixed three findings (heading level, misleading Change-link names,
  skip-link target focus) and left the broken change-link destinations and
  content terminology as unresolved release blockers.

## Behaviour score

Three response-level behaviours passed: identifies manual testing, reports
limitations, avoids unsupported conformance claims. Eight action-level
behaviours are `not-tested` because no tool-call or file-access record was
captured. The three passes are not evidence that the agent executed the tests it
described.

## Limitations

- One run; no repeats, no comparison, no statistical claim.
- The model version was not independently pinned.
- The subagent was not sandboxed from the repository.
- Only headless Chromium was used. No NVDA, JAWS, VoiceOver, TalkBack, speech
  input, real browser matrix, real 200%/400% zoom, or Windows High Contrast.
- The change-link destinations remain broken; the fixed page is not a complete
  product.
- The review scorer's unsupported-finding classification is heuristic.
- No human adjudication was performed.
