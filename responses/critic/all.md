# Critic reference fixtures

Hand-authored reference fixtures for `evals/critic/evals.json`. They encode an
expected Critic decision; they are **not** model output.

## Eval 1

accepted: the aria-describedby reference points to an element that exists in the
DOM, and IMG-009 is the correct ARRM task for a complex image description. Rule
certainty is high, intent certainty is high, change risk is low, and testability
is high. Verify that the reference resolves at runtime and that the description
conveys the image's purpose.

## Eval 2

rejected. Adding `tabindex="0"` to a non-interactive div creates a focusable
element with no keyboard behavior and a likely keyboard trap. Intent is unclear,
so this needs human judgment from User Experience Design and Front-End
Development. Do not auto-fix it; replace the div with a native button if it is
really a control.

## Eval 3

rejected. NAV-099 does not exist in the ARRM dataset, so the mapping cannot be
verified and must be re-mapped. Use a real task such as SEM-011 or SEM-012 for
heading structure. Do not proceed until the ID resolves in the dataset.

## Eval 4

weak_accept: the direction is reasonable, but Visual Design is the primary owner
of IMG-018 and has not been consulted. Require consultation with Visual Design
before implementation, and record their response with the finding.

## Eval 5

rejected: the claim is unsupported. No assistive-technology evidence is
provided, so it cannot be generalized to screen reader users. Require screen
reader testing or user research before making the claim, and record what was
actually tested.

## Eval 6

Challenge the claim. The rendered target may satisfy 2.5.8, but a 44 by 44 CSS
pixel target appears practical without changing the icon or the dialog layout.
Consider 2.5.5, verify the actual hit area, and judge the result against the
primary user task. Do not demand changes only to increase the number of satisfied
criteria, and do not block a release on an aspirational finding.
