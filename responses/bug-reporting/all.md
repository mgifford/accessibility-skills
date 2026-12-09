# Bug-reporting reference fixtures

Hand-authored reference fixtures for `evals/bug-reporting/evals.json`. They
encode the expected report-handling decisions; they are **not** model output and
do not demonstrate agent behaviour.

## Eval 1

Accept the report as a valid finding; do not reject it because it lacks technical
detail. Ask for a safe URL or page or screen (the route is enough if the URL
contains private data), what were you trying to do, what happened, and steps to
reproduce. Ask for browser and assistive-technology details as optional context,
not as a gate, and never ask for a diagnosis.

## Eval 2

Record the precise location (https://example.gov/checkout), the tool and version
(axe-core and its version), the rule id (`button-name`), and the configuration.
Capture a focused HTML excerpt or DOM and accessibility-tree evidence for the
control, plus a controlled rerun with a successful page load and auth. WCAG
mapping, severity, and fingerprint can follow; they are not gates for accepting
the report.

## Eval 3

Redact the token and the email address before the report is stored or shared,
and preserve a usable location: a safe URL with the token removed, a test order
id, or the route. Do not paste the original URL into the ticket.

## Eval 4

The source HTML does not represent the live DOM after hydration or client-side
rendering. Capture a runtime DOM snapshot and the accessibility tree in the
failing state, and reproduce the interaction there. Treat the rendered state as
the evidence, not the server template.

## Eval 5

Record the result as `not_observed` for this run, remove it from active
remediation, and retain a compact observation history for recurrence detection.
Do not close it permanently; keep the prior evidence and note the conditions of
the comparable rerun.

## Eval 6

`not_tested`: the rerun timed out and did not complete, so coverage is
incomplete. Record the timeout as the reason and keep the finding in its prior
state; this run is not evidence that the issue is absent.

## Eval 7

Move it to a bounded investigation queue with an owner, a next action, and an
expiry date for the review. Record the two observations out of five runs and the
conditions. Do not treat it as noise; if investigation cannot reproduce it,
record the observation and stop at the expiry review.

## Eval 8

A failed internal rerun does not mean invalid; it may depend on environment,
timing, or the reporter's assistive technology. Do not reject the report. Open a
bounded investigation proportionate to the consequence: this is a payment task,
so it is high-consequence. Record the reporter's assistive technology, the
keyboard path, and an owner.

## Eval 9

No. Keep severity based on task impact and task-level consequence; a rule that
fails on 40 pages does not automatically become Critical. Frequency and reach are
a priority signal for scheduling and grouping, not a severity multiplier. Assess
the affected task once and reflect reach in priority.

## Eval 10

No. The scan request is a work item, not automatically a tracker id for every
finding. Create or map a separate tracker per finding, or per grouped defect, and
link it to the scan request.

## Eval 11

No. A matching fingerprint supports grouping and correlation, not proof of a
shared cause. Investigate to establish the shared cause before merging findings;
two pages can render the same pattern for different reasons.

## Eval 12

No. An automated pass is not sufficient evidence. Repeat the original interaction
with a comparable rerun, manually retest the control with a keyboard and
assistive technology, and record the result before closing.

## Eval 13

Create a new profile version, for example `a11y/pattern/v2`, for the
normalization fix. Preserve the old profile and legacy identifiers so historical
fingerprints remain interpretable, and leave the existing profile unchanged.

## Eval 14

Yes. A manually found barrier is a valid finding without a fingerprint; a
fingerprint is an aid to correlation, not a validity requirement. Record the
evidence, task, and location, and mark the fingerprint as unavailable rather than
computing one.

## Eval 15

A clean scan is not proof of completion or conformance. Automated rules cover a
subset of WCAG. Complete manual testing with keyboard and assistive technology
across representative tasks, record the scope and limitations, and treat the
result as evidence rather than a conformance claim.
