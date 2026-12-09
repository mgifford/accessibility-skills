# Planner reference fixtures

Hand-authored reference fixtures for `evals/planner/evals.json`. They encode an
expected planning decision; they are **not** model output.

## Eval 1

Required criteria: 2.4.7, 2.5.8, and 4.1.2. ARRM tasks: INP-018 and INP-025
(Front-End Development, with Visual Design secondary). Enhanced opportunity:
2.5.5 at 44 by 44 CSS pixels, `obligation: aspirational`, `decision: implement`,
risk low, ARRM task CSS-027 (Visual Design). Reason: the interactive area can
grow without changing the 20px icon or the dialog behavior. Verification:
measure the rendered target, test keyboard activation, and confirm the
accessible name.

## Eval 2

Required: 1.3.6 (autocomplete tokens), 3.3.8, and the standard form criteria.
Enhanced: 3.3.9 Accessible Authentication (Enhanced), `obligation: aspirational`,
ARRM task FRM-042 (User Experience Design). Support passkeys or another
non-cognitive method, keep password managers and paste working, and propose a
mechanism if a test is unavoidable. The authentication architecture, retention
of remember-me data, and recovery policy are security and privacy decisions:
escalate them to a human decision owner rather than deciding alone. Keep the
decision state separate from the obligation.

## Eval 3

AAA-001 does not exist in the ARRM dataset, so it cannot be used. The 44px target
is CSS-027 (2.5.5, primary Visual Design). Verify the task ID and role in
`data/arrm/arrm-all-tasks.csv` before recording ownership; do not invent task
identifiers or role assignments.
