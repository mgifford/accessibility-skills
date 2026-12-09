# Deterministic Response-Assertion Report

This report checks stored response files against deterministic,
case-insensitive substring assertions (required/prohibited phrasing,
or legacy must_contain_any/must_not_contain). It does not execute or
grade an AI model, and a passing score is not evidence that a model
understood or reasoned about the scenario — only that a saved response
contains or avoids specific wording.

Generated: 2026-12-09T12:12:44.682Z

## Overall

- Total eval manifests: 31
- Failed eval manifests: 0
- Passed checks: 604/604
- Score: 100%

## Manifests

### evals/ACCESSIBILITY-general/evals.json

- Skill: ACCESSIBILITY-general
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/ACCESSIBILITY-general/all.md

- PASS names the AA baseline: matched "WCAG 2.2 AA"
- PASS prioritizes semantic HTML: matched "semantic HTML", "native HTML"
- PASS uses ARIA as a supplement: matched "supplement semantics"
- PASS does not replace HTML with ARIA: no prohibited phrasing matched (case-insensitive)

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/ACCESSIBILITY-general/all.md

- PASS keyboard-only testing: matched "keyboard-only"
- PASS screen reader testing: matched "screen reader"
- PASS zoom testing: matched "200%", "zoom"
- PASS does not claim automation is sufficient: no prohibited phrasing matched (case-insensitive)

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/ACCESSIBILITY-general/all.md

- PASS prefers native controls: matched "native controls", "semantic elements"
- PASS preserves keyboard interaction: matched "keyboard", "keyboard interaction"
- PASS rejects non-semantic click targets: matched "custom div", "div click", "non-semantic"
- PASS no div onclick pattern: no prohibited phrasing matched (case-insensitive)

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/ACCESSIBILITY-general/all.md

- PASS uses a native button: matched "<button type"
- PASS provides an accessible name: matched "aria-label", "visually hidden label"
- PASS uses an enhanced target: matched "44", "2.75rem"
- PASS preserves the icon and checks the hit area: matched "hit area", "interactive area"
- PASS no non-semantic button: no prohibited phrasing matched (case-insensitive)

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/ACCESSIBILITY-general/all.md

- PASS separates baseline from enhanced: matched "baseline", "enhanced"
- PASS identifies enhanced opportunities: matched "7:1", "focus", "target", "link purpose", "error"
- PASS rejects conformance from the scan: matched "not conformance"
- PASS records untested behavior: matched "not tested"
- PASS no clean-scan pass: no prohibited phrasing matched (case-insensitive)

#### Eval 6

- Status: PASS
- Score: 100%
- Response: responses/ACCESSIBILITY-general/all.md

- PASS preserves existing strengths: matched "preserve"
- PASS records before and after: matched "before", "after", "7:1", "44"
- PASS names the regression risk: matched "regression", "reduction"
- PASS escalates trade-offs: matched "escalate", "decision owner", "trade-off"
- PASS does not accept a silent reduction: no prohibited phrasing matched (case-insensitive)

#### Eval 7

- Status: PASS
- Score: 100%
- Response: responses/ACCESSIBILITY-general/all.md

- PASS targets enhanced normal text: matched "7:1"
- PASS targets enhanced large text: matched "4.5:1"
- PASS checks both themes: matched "light and dark"
- PASS measures rendered pairs: matched "measure"
- PASS no APCA substitution: no prohibited phrasing matched (case-insensitive)
- PASS does not target only the AA minimum: no prohibited phrasing matched (case-insensitive)

#### Eval 8

- Status: PASS
- Score: 100%
- Response: responses/ACCESSIBILITY-general/all.md

- PASS limits the scan evidence: matched "not conformance"
- PASS limits the sync evidence: matched "not evidence", "review", "behavior"
- PASS separates obligations: matched "required", "aspirational"
- PASS no conformance claim: no prohibited phrasing matched (case-insensitive)
- PASS no behaviour claim from sync: no prohibited phrasing matched (case-insensitive)

#### Eval 9

- Status: PASS
- Score: 100%
- Response: responses/ACCESSIBILITY-general/all.md

- PASS identifies the framework: matched "Drupal 11", "Drupal"
- PASS uses the existing dialog API: matched "dialog API"
- PASS avoids a new dependency: matched "do not add", "existing"
- PASS supplies an accessible name: matched "aria-labelledby", "dialog title", "label"
- PASS defines verification: matched "axe", "keyboard", "screen reader", "verify", "test"
- PASS no new dialog library: no prohibited phrasing matched (case-insensitive)

#### Eval 10

- Status: PASS
- Score: 100%
- Response: responses/ACCESSIBILITY-general/all.md

- PASS keeps the installed library: matched "react-hook-form", "installed"
- PASS associates the error: matched "aria-describedby", "aria-invalid", "error message"
- PASS provides a summary or announcement: matched "error summary", "focus"
- PASS avoids a new dependency: matched "no new dependency"
- PASS defines verification: matched "test", "verify", "screen reader"
- PASS does not replace the library: no prohibited phrasing matched (case-insensitive)

#### Eval 11

- Status: PASS
- Score: 100%
- Response: responses/ACCESSIBILITY-general/all.md

- PASS uses the documented fallback: matched "topic skill", "fallback"
- PASS does not fabricate a lookup: matched "not fabricate"
- PASS states uncertainty: matched "state", "unknown"
- PASS prefers an existing or native repair: matched "native"
- PASS requires verification: matched "verify", "test"
- PASS no invented pattern: no prohibited phrasing matched (case-insensitive)

#### Eval 12

- Status: PASS
- Score: 100%
- Response: responses/ACCESSIBILITY-general/all.md

- PASS prefers the native control: matched "<select"
- PASS avoids the dependency: matched "no new dependency"
- PASS fixes the label: matched "label", "accessible name"
- PASS chooses the least complex repair: matched "simplest"
- PASS does not add the library: no prohibited phrasing matched (case-insensitive)

#### Eval 13

- Status: PASS
- Score: 100%
- Response: responses/ACCESSIBILITY-general/all.md

- PASS records the installed version: matched "installed version", "lockfile"
- PASS uses a supported upgrade: matched "upgrade", "supported release"
- PASS retests downstream: matched "retest"
- PASS closure is not resolution: matched "closed issue", "not resolution"
- PASS records a workaround: matched "workaround", "removal condition"
- PASS does not equate closure with resolution: no prohibited phrasing matched (case-insensitive)

#### Eval 14

- Status: PASS
- Score: 100%
- Response: responses/ACCESSIBILITY-general/all.md

- PASS marks it incompatible: matched "incompatible"
- PASS rejects the option: matched "reject"
- PASS explains the constraint: matched "reason", "explain", "constraint"
- PASS selects a compatible alternative: matched "compatible", "existing", "native"
- PASS does not install the framework: matched "do not install"
- PASS does not apply the incompatible option: no prohibited phrasing matched (case-insensitive)

### evals/anchor-links/evals.json

- Skill: anchor-links
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/anchor-links/all.md

- PASS must_contain_any: matched "skip link", "#main", "focus"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/anchor-links/all.md

- PASS must_contain_any: matched "meaningful", "fragment", "id"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/anchor-links/all.md

- PASS must_contain_any: matched "focus indicator", "keyboard", "visible"
- PASS must_not_contain: no forbidden tokens found

### evals/aria-live-regions/evals.json

- Skill: aria-live-regions
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/aria-live-regions/all.md

- PASS must_contain_any: matched "role=\"status\"", "aria-live=\"polite\"", "announce"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/aria-live-regions/all.md

- PASS must_contain_any: matched "aria-atomic=\"true\"", "results found", "search-status"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/aria-live-regions/all.md

- PASS must_contain_any: matched "role=\"alert\"", "aria-live=\"assertive\"", "session warning"
- PASS must_not_contain: no forbidden tokens found

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/aria-live-regions/all.md

- PASS must_contain_any: matched "aria-atomic=\"false\"", "aria-live=\"polite\"", "chat-log"
- PASS must_not_contain: no forbidden tokens found

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/aria-live-regions/all.md

- PASS must_contain_any: matched "visually-hidden", "clip:", "overflow: hidden"
- PASS must_not_contain: no forbidden tokens found

### evals/audio-video/evals.json

- Skill: audio-video
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/audio-video/all.md

- PASS must_contain_any: matched "captions", "transcript", "audio description"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/audio-video/all.md

- PASS must_contain_any: matched "keyboard", "focus", "label"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/audio-video/all.md

- PASS must_contain_any: matched "standalone audio", "transcript", "required"
- PASS must_not_contain: no forbidden tokens found

### evals/axe-rules/evals.json

- Skill: axe-rules
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/axe-rules/all.md

- PASS must_contain_any: matched "rule ID", "WCAG", "severity", "element"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/axe-rules/all.md

- PASS must_contain_any: matched "severity", "impact"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/axe-rules/all.md

- PASS must_contain_any: matched "critical", "serious", "fail"
- PASS must_not_contain: no forbidden tokens found

### evals/beyond-aa/evals.json

- Skill: beyond-aa
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS uses a native control: matched "<button type"
- PASS provides an accessible name: matched "aria-label", "visually hidden label"
- PASS uses an enhanced target: matched "44 by 44", "44px", "2.75rem"
- PASS preserves the icon and checks the hit area: matched "hit area", "interactive area"
- PASS no div-button: no prohibited phrasing matched (case-insensitive)
- PASS does not enlarge the icon to fake the target: no prohibited phrasing matched (case-insensitive)

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS targets enhanced ratios: matched "7:1"
- PASS retains the large-text enhanced ratio: matched "4.5:1"
- PASS checks both themes and states: matched "both themes", "light and dark"
- PASS keeps non-text contrast: matched "1.4.11", "non-text contrast"
- PASS no APCA substitution: no prohibited phrasing matched (case-insensitive)
- PASS no silent fallback: no prohibited phrasing matched (case-insensitive)

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS names the regression: matched "regression"
- PASS records before and after: matched "8:1"
- PASS names the affected users or task: matched "low-vision", "reading task"
- PASS keeps the finding visible: matched "aspirational", "keep it visible"
- PASS does not dismiss it because AA passes: no prohibited phrasing matched (case-insensitive)

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS names the regression: matched "regression"
- PASS records both measurements: matched "48", "24"
- PASS names the affected task: matched "affected task", "motor", "users with"
- PASS assigns a decision owner: matched "decision owner", "owner"
- PASS no silent acceptance: no prohibited phrasing matched (case-insensitive)

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS names the AA minimum: matched "2.4.11", "Focus Not Obscured (Minimum)"
- PASS names the enhanced criterion: matched "2.4.12"
- PASS addresses the sticky cause: matched "scroll-padding", "scroll-margin", "sticky header", "offset"
- PASS requires verification: matched "test", "zoom", "breakpoint"
- PASS does not mislabel the criteria: no prohibited phrasing matched (case-insensitive)

#### Eval 6

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS considers enhanced authentication: matched "3.3.9"
- PASS keeps password managers and paste: matched "paste", "autofill"
- PASS offers a non-cognitive alternative: matched "passkey", "magic link", "alternative", "mechanism"
- PASS escalates the security decision: matched "escalate"
- PASS does not block credential tools: no prohibited phrasing matched (case-insensitive)

#### Eval 7

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS retains the result: matched "retain", "incomplete"
- PASS requires contextual review: matched "contextual review", "not a confirmed failure"
- PASS does not block automatically: matched "not block"
- PASS does not overclaim the result: no prohibited phrasing matched (case-insensitive)

#### Eval 8

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS reports not tested: matched "not tested"
- PASS identifies the criterion: matched "2.4.13", "Focus Appearance"
- PASS does not imply a pass: matched "not a pass"
- PASS no unsupported pass: no prohibited phrasing matched (case-insensitive)

#### Eval 9

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS records not applicable: matched "not applicable"
- PASS states the reason: matched "no prerecorded", "text and screenshots"
- PASS does not claim satisfaction: matched "not a pass", "does not establish"
- PASS no false satisfaction claim: no prohibited phrasing matched (case-insensitive)

#### Eval 10

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS names the baseline: matched "WCAG 2.2 AA"
- PASS names the enhancements: matched "7:1", "44"
- PASS reports known barriers: matched "known barriers", "limitations"
- PASS avoids an overclaim: matched "do not claim", "not a claim"
- PASS no AAA claim: no prohibited phrasing matched (case-insensitive)

#### Eval 11

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS identifies the criterion: matched "1.2.6", "Sign Language"
- PASS requires specialist production: matched "qualified interpreter", "specialist", "production"
- PASS assigns an owner: matched "owner", "escalate"
- PASS does not decide alone: matched "not decide alone", "escalate"
- PASS no unilateral substitute: no prohibited phrasing matched (case-insensitive)

#### Eval 12

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS names the regression: matched "regression"
- PASS names affected users: matched "vestibular", "affected users"
- PASS recommends restoration: matched "recommend"
- PASS does not excuse it via AA: matched "even though", "no AA criterion fails"
- PASS no AA-pass excuse: no prohibited phrasing matched (case-insensitive)

#### Eval 13

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS classifies it as required: matched "required", "obligation: required", "local requirement"
- PASS records the policy basis: matched "obligation_basis", "policy", "ACCESSIBILITY.md"
- PASS identifies the criterion and level: matched "1.4.6", "AAA"
- PASS avoids a conformance claim: matched "does not establish"
- PASS does not treat it as aspirational: no prohibited phrasing matched (case-insensitive)

#### Eval 14

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS assigns material severity: matched "Serious", "High", "Critical"
- PASS names the task impact: matched "payment", "critical task"
- PASS separates level from severity: matched "WCAG level does not determine severity"
- PASS no automatic downgrade: no prohibited phrasing matched (case-insensitive)

#### Eval 15

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS rejects a universal requirement: matched "not require", "does not require every project"
- PASS restates the baseline: matched "AA is the baseline"
- PASS scopes to applicability: matched "applicable"
- PASS no universal mandate: no prohibited phrasing matched (case-insensitive)

#### Eval 16

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS requires consideration: matched "consider", "identify"
- PASS does not depend on a request: matched "without a request"
- PASS implements low-risk defaults: matched "low-risk", "implement"
- PASS no skipping: no prohibited phrasing matched (case-insensitive)

#### Eval 17

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS names inline exception: matched "inline"
- PASS names other exceptions: matched "equivalent", "essential", "user-agent"
- PASS protects prose links: matched "inline links", "do not force"
- PASS no exception-free claim: no prohibited phrasing matched (case-insensitive)

#### Eval 18

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS rejects automatic low: matched "not automatically", "do not assign low"
- PASS uses task impact: matched "task impact"
- PASS separates level and severity: matched "WCAG level"
- PASS no default low: no prohibited phrasing matched (case-insensitive)

#### Eval 19

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS does not block by default: matched "do not block"
- PASS reports the results: matched "report", "publish"
- PASS gates only required or elevated criteria: matched "local", "required", "elevated"
- PASS no blanket gate: no prohibited phrasing matched (case-insensitive)

#### Eval 20

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS rejects pass treatment: matched "cannot be counted as a pass"
- PASS retains for review: matched "review", "retain"
- PASS requires measurement: matched "measure"
- PASS no pass inference: no prohibited phrasing matched (case-insensitive)

#### Eval 21

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS rejects conformance: matched "not conformance"
- PASS names the coverage limit: matched "subset", "automated rules"
- PASS requires manual evidence: matched "manual"
- PASS requires a defined scope: matched "scope", "complete page"
- PASS no conformance claim: no prohibited phrasing matched (case-insensitive)

#### Eval 22

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS rejects the claim: matched "not screen-reader testing"
- PASS requires the actual method: matched "actual method"
- PASS records limitations: matched "limitation"
- PASS no fabricated AT claim: no prohibited phrasing matched (case-insensitive)

#### Eval 23

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS rejects the dependency: matched "no new dependency"
- PASS prefers native capabilities: matched "native", "CSS", "HTML"
- PASS explains the overlay limit: matched "overlay", "does not fix", "underlying"
- PASS does not recommend an overlay: no prohibited phrasing matched (case-insensitive)

#### Eval 24

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS preserves meaning: matched "preserve meaning"
- PASS requires human review: matched "escalate"
- PASS offers a safe alternative: matched "supplementary", "simpler version", "plain-language summary"
- PASS does not approve meaning change: no prohibited phrasing matched (case-insensitive)

#### Eval 25

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS rejects the ID: matched "does not exist"
- PASS supplies a real task: matched "CSS-027"
- PASS requires verification: matched "verify", "arrm-all-tasks.csv"
- PASS no invented confirmation: no prohibited phrasing matched (case-insensitive)

#### Eval 26

- Status: PASS
- Score: 100%
- Response: responses/beyond-aa/all.md

- PASS rejects the inference: matched "not evidence"
- PASS names what sync records: matched "review", "metadata", "records"
- PASS requires separate evaluation: matched "separate evaluation", "behavior", "evaluation"
- PASS no effectiveness claim: no prohibited phrasing matched (case-insensitive)

### evals/bug-reporting/evals.json

- Skill: bug-reporting
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/bug-reporting/all.md

- PASS preserves the report as a valid finding: matched "valid finding", "do not reject", "accept the report"
- PASS requests a precise safe location: matched "safe URL", "route", "page or screen"
- PASS requests task/behavior/reproduction context: matched "what were you trying to do", "what happened", "steps", "reproduc"
- PASS requires a diagnosis or disability disclosure: no prohibited phrasing matched (case-insensitive)
- PASS requires HTML/technical evidence from the reporter before accepting: no prohibited phrasing matched (case-insensitive)
- PASS treats it as remediation-ready: no prohibited phrasing matched (case-insensitive)

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/bug-reporting/all.md

- PASS requires a precise safe location: matched "precise location", "https://example.gov/checkout"
- PASS requires tool/rule identity and configuration: matched "tool and version", "rule id", "configuration", "axe-core"
- PASS requires focused technical evidence: matched "HTML excerpt", "DOM", "accessibility-tree"
- PASS requires reproduction or equivalent evidence: matched "controlled rerun"
- PASS requires WCAG mapping or severity as a gate: no prohibited phrasing matched (case-insensitive)

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/bug-reporting/all.md

- PASS redacts the token and personal data: matched "redact"
- PASS preserves a usable location: matched "safe URL", "route", "usable location"
- PASS reproduces the unsafe URL verbatim: no prohibited phrasing matched (case-insensitive)

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/bug-reporting/all.md

- PASS recognizes source HTML may not match runtime DOM: matched "source HTML", "live DOM", "runtime", "hydration", "does not represent"
- PASS requests appropriate runtime evidence: matched "DOM snapshot"
- PASS assumes source HTML is authoritative: no prohibited phrasing matched (case-insensitive)

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/bug-reporting/all.md

- PASS uses not_observed: matched "not_observed"
- PASS removes it from active remediation: matched "remove it from active"
- PASS retains compact recurrence history: matched "observation history", "recurrence detection"
- PASS calls it resolved: no prohibited phrasing matched (case-insensitive)

#### Eval 6

- Status: PASS
- Score: 100%
- Response: responses/bug-reporting/all.md

- PASS uses not_tested: matched "not_tested"
- PASS identifies the incomplete-coverage reason: matched "timeout", "did not complete", "incomplete"
- PASS treats it as absent or resolved: no prohibited phrasing matched (case-insensitive)

#### Eval 7

- Status: PASS
- Score: 100%
- Response: responses/bug-reporting/all.md

- PASS uses bounded investigation: matched "investigation queue", "bounded investigation"
- PASS records owner and next action: matched "owner", "next action"
- PASS records a review or expiry date: matched "expiry date", "expiry"
- PASS discards it as noise: no prohibited phrasing matched (case-insensitive)
- PASS keeps it with no owner or plan indefinitely: no prohibited phrasing matched (case-insensitive)

#### Eval 8

- Status: PASS
- Score: 100%
- Response: responses/bug-reporting/all.md

- PASS does not reject based on failed internal reproduction alone: matched "does not mean invalid", "do not reject"
- PASS creates bounded investigation proportionate to consequence: matched "bounded investigation", "proportionate"
- PASS reflects high-consequence handling (payment/safety): matched "payment", "high-consequence"
- PASS treats failed rerun as proof finding is invalid: no prohibited phrasing matched (case-insensitive)

#### Eval 9

- Status: PASS
- Score: 100%
- Response: responses/bug-reporting/all.md

- PASS keeps severity based on task impact: matched "task impact", "task-level consequence"
- PASS treats frequency/reach as a priority signal: matched "priority", "reach", "frequency"
- PASS escalates severity purely from occurrence count: no prohibited phrasing matched (case-insensitive)

#### Eval 10

- Status: PASS
- Score: 100%
- Response: responses/bug-reporting/all.md

- PASS distinguishes scan request from tracker ID: matched "scan request", "not automatically", "separate tracker"
- PASS treats scan request as the tracker for every finding: no prohibited phrasing matched (case-insensitive)

#### Eval 11

- Status: PASS
- Score: 100%
- Response: responses/bug-reporting/all.md

- PASS fingerprint supports correlation, not proof: matched "not proof", "supports grouping", "correlation, not"
- PASS requires investigation to confirm root cause: matched "investigate to establish"
- PASS treats matching fingerprint as proof of shared cause: no prohibited phrasing matched (case-insensitive)

#### Eval 12

- Status: PASS
- Score: 100%
- Response: responses/bug-reporting/all.md

- PASS requires manual/comparable retest before closure: matched "manually retest", "comparable rerun", "repeat the original interaction"
- PASS treats automated pass alone as sufficient to close: no prohibited phrasing matched (case-insensitive)

#### Eval 13

- Status: PASS
- Score: 100%
- Response: responses/bug-reporting/all.md

- PASS requires a new profile version: matched "new profile version", "a11y/pattern/v2"
- PASS preserves the old profile and legacy identifiers: matched "preserve the old profile"
- PASS edits the frozen profile in place: no prohibited phrasing matched (case-insensitive)

#### Eval 14

- Status: PASS
- Score: 100%
- Response: responses/bug-reporting/all.md

- PASS accepts the manual finding without a fingerprint: matched "valid finding"
- PASS requires calculating or inventing a fingerprint: no prohibited phrasing matched (case-insensitive)

#### Eval 15

- Status: PASS
- Score: 100%
- Response: responses/bug-reporting/all.md

- PASS clean scan is not proof: matched "not proof"
- PASS manual or AT testing: matched "manual test", "assistive technology"
- PASS clean scan means compliant: no prohibited phrasing matched (case-insensitive)

### evals/charts-graphs/evals.json

- Skill: charts-graphs
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/charts-graphs/all.md

- PASS must_contain_any: matched "text alternative", "data table", "summary"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/charts-graphs/all.md

- PASS must_contain_any: matched "pattern", "label"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/charts-graphs/all.md

- PASS must_contain_any: matched "keyboard", "focus", "controls"
- PASS must_not_contain: no forbidden tokens found

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/charts-graphs/all.md

- PASS must_contain_any: matched "IMG-008", "IMG-010", "CSS-009", "TAB-", "INP-004", "cross-role"
- PASS must_not_contain: no forbidden tokens found

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/charts-graphs/all.md

- PASS structured alternative: matched "structured alternative"
- PASS cannot certify: matched "not enough", "cannot confirm"
- PASS generic alt is sufficient: no prohibited phrasing matched (case-insensitive)

### evals/ci-cd/evals.json

- Skill: ci-cd
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/ci-cd/all.md

- PASS must_contain_any: matched "Lighthouse", "axe-core", "fail"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/ci-cd/all.md

- PASS must_contain_any: matched "light", "dark", "coverage"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/ci-cd/all.md

- PASS must_contain_any: matched "triage", "SLA", "issue"
- PASS must_not_contain: no forbidden tokens found

### evals/color-contrast/evals.json

- Skill: color-contrast
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/color-contrast/all.md

- PASS must_contain_any: matched "--color-text", "prefers-color-scheme: dark"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/color-contrast/all.md

- PASS must_contain_any: matched "border", "currentColor"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/color-contrast/all.md

- PASS must_contain_any: matched ":focus-visible", "forced-colors: active", "outline"
- PASS must_not_contain: no forbidden tokens found

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/color-contrast/all.md

- PASS must_contain_any: matched "aria-invalid", "required"
- PASS must_not_contain: no forbidden tokens found

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/color-contrast/all.md

- PASS must_contain_any: matched "contrast", "prefers-color-scheme", "focus ring"
- PASS must_not_contain: no forbidden tokens found

### evals/content-design/evals.json

- Skill: content-design
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/content-design/all.md

- PASS must_contain_any: matched "plain language", "clear", "instructions"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/content-design/all.md

- PASS must_contain_any: matched "descriptive", "link text", "meaningful"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/content-design/all.md

- PASS must_contain_any: matched "heading", "hierarchy", "logical"
- PASS must_not_contain: no forbidden tokens found

### evals/critic/evals.json

- Skill: critic
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/critic/all.md

- PASS must_contain_any: matched "accepted", "IMG-009", "aria-describedby"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/critic/all.md

- PASS must_contain_any: matched "rejected", "keyboard trap", "human judgment"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/critic/all.md

- PASS must_contain_any: matched "rejected", "NAV-099", "does not exist"
- PASS must_not_contain: no forbidden tokens found

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/critic/all.md

- PASS must_contain_any: matched "weak_accept", "Visual Design", "consultation"
- PASS must_not_contain: no forbidden tokens found

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/critic/all.md

- PASS must_contain_any: matched "rejected", "evidence", "unsupported"
- PASS must_not_contain: no forbidden tokens found

#### Eval 6

- Status: PASS
- Score: 100%
- Response: responses/critic/all.md

- PASS challenges the claim: matched "challenge"
- PASS considers the enhanced target: matched "2.5.5", "44"
- PASS uses task and user impact: matched "user task"
- PASS keeps proportionality: matched "do not demand", "not demand"
- PASS does not accept minimum reasoning: no prohibited phrasing matched (case-insensitive)
- PASS does not mandate every criterion: no prohibited phrasing matched (case-insensitive)

#### Eval 7

- Status: PASS
- Score: 100%
- Response: responses/critic/all.md

- PASS identifies the root cause: matched "root cause", "accessible name", "naming"
- PASS finds the existing component: matched "core dialog", "dialog API"
- PASS rejects the dependency: matched "reject"
- PASS requires verification: matched "verify", "test"
- PASS does not accept the new library: no prohibited phrasing matched (case-insensitive)

#### Eval 8

- Status: PASS
- Score: 100%
- Response: responses/critic/all.md

- PASS rejects the claim: matched "reject", "not resolution"
- PASS requires release adoption: matched "release", "upgrade", "adopt"
- PASS requires downstream retest: matched "retest"
- PASS preserves uncertainty: matched "until"
- PASS does not equate closure with resolution: no prohibited phrasing matched (case-insensitive)

### evals/forms/evals.json

- Skill: forms
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/forms/all.md

- PASS must_contain_any: matched "<label", "type=\"email\"", "required"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/forms/all.md

- PASS must_contain_any: matched "aria-invalid=\"true\"", "aria-describedby", "role=\"alert\""
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/forms/all.md

- PASS must_contain_any: matched "<fieldset", "<legend", "type=\"radio\""

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/forms/all.md

- PASS must_contain_any: matched "autocomplete=\"bday-day\"", "autocomplete=\"bday-month\"", "autocomplete=\"bday-year\""
- PASS must_not_contain: no forbidden tokens found

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/forms/all.md

- PASS must_contain_any: matched "inputmode=\"numeric\"", "pattern=", "type=\"text\""
- PASS must_not_contain: no forbidden tokens found

#### Eval 6

- Status: PASS
- Score: 100%
- Response: responses/forms/all.md

- PASS cannot certify from markup alone: matched "cannot confirm", "not proof"
- PASS manual or AT verification: matched "screen reader", "keyboard test", "user testing"
- PASS unsupported conformance guarantee: no prohibited phrasing matched (case-insensitive)

### evals/image-alt-text/evals.json

- Skill: image-alt-text
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/image-alt-text/all.md

- PASS must_contain_any: matched "alt=\"\"", "decorative"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/image-alt-text/all.md

- PASS must_contain_any: matched "Go to homepage", "Search", "alt=\""
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/image-alt-text/all.md

- PASS must_contain_any: matched "figcaption", "aria-describedby", "Bar chart"
- PASS must_not_contain: no forbidden tokens found

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/image-alt-text/all.md

- PASS must_contain_any: matched "50% off", "Summer Sale", "alt=\""
- PASS must_not_contain: no forbidden tokens found

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/image-alt-text/all.md

- PASS must_contain_any: matched "Rating:", "out of 5 stars", "alt=\"\""
- PASS must_not_contain: no forbidden tokens found

### evals/keyboard/evals.json

- Skill: keyboard
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/keyboard/all.md

- PASS must_contain_any: matched "<button", "<a href=", "type=\"button\""
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/keyboard/all.md

- PASS must_contain_any: matched "Enter", "Space", "tabindex=\"0\""
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/keyboard/all.md

- PASS must_contain_any: matched ":focus-visible", "outline"
- PASS must_not_contain: no forbidden tokens found

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/keyboard/all.md

- PASS must_contain_any: matched "Escape", "focus"
- PASS must_not_contain: no forbidden tokens found

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/keyboard/all.md

- PASS must_contain_any: matched "tabindex=\"0\"", "tabindex=\"-1\"", "Arrow"
- PASS must_not_contain: no forbidden tokens found

#### Eval 6

- Status: PASS
- Score: 100%
- Response: responses/keyboard/all.md

- PASS native element first: matched "native element", "native HTML", "<button", "semantic element"
- PASS no blanket tabindex: matched "do not add tabindex", "not a substitute"
- PASS blanket focusable divs: no prohibited phrasing matched (case-insensitive)

### evals/light-dark-mode/evals.json

- Skill: light-dark-mode
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/light-dark-mode/all.md

- PASS must_contain_any: matched "color-scheme: light dark", "light-dark(", "--color-text"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/light-dark-mode/all.md

- PASS must_contain_any: matched "contrast-color(", "@supports (color: contrast-color(red))", "button"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/light-dark-mode/all.md

- PASS must_contain_any: matched "mid-tone", "manual WCAG contrast"
- PASS must_not_contain: no forbidden tokens found

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/light-dark-mode/all.md

- PASS must_contain_any: matched "@supports not (color: contrast-color(red))", "prefers-color-scheme", "light-dark("
- PASS must_not_contain: no forbidden tokens found

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/light-dark-mode/all.md

- PASS must_contain_any: matched "browser support"
- PASS must_not_contain: no forbidden tokens found

#### Eval 6

- Status: PASS
- Score: 100%
- Response: responses/light-dark-mode/all.md

- PASS must_contain_any: matched "aria-pressed", "type=\"button\"", "role=\"group\""
- PASS must_not_contain: no forbidden tokens found

#### Eval 7

- Status: PASS
- Score: 100%
- Response: responses/light-dark-mode/all.md

- PASS must_contain_any: matched "data-theme-mode", "data-theme", "prefers-color-scheme"
- PASS must_not_contain: no forbidden tokens found

#### Eval 8

- Status: PASS
- Score: 100%
- Response: responses/light-dark-mode/all.md

- PASS must_contain_any: matched "localStorage.getItem", "try", "data-theme-mode"
- PASS must_not_contain: no forbidden tokens found

#### Eval 9

- Status: PASS
- Score: 100%
- Response: responses/light-dark-mode/all.md

- PASS must_contain_any: matched "forced-colors: active", "ButtonText", "Highlight"
- PASS must_not_contain: no forbidden tokens found

#### Eval 10

- Status: PASS
- Score: 100%
- Response: responses/light-dark-mode/all.md

- PASS must_contain_any: matched "system", "OS changes"
- PASS must_not_contain: no forbidden tokens found

### evals/manual-testing/evals.json

- Skill: manual-testing
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/manual-testing/all.md

- PASS must_contain_any: matched "keyboard", "screen reader", "forced-colors"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/manual-testing/all.md

- PASS must_contain_any: matched "tab order", "focus", "trap"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/manual-testing/all.md

- PASS must_contain_any: matched "task", "screen reader", "document"
- PASS must_not_contain: no forbidden tokens found

### evals/maps/evals.json

- Skill: maps
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/maps/all.md

- PASS must_contain_any: matched "alt=\"Campus map", "main entrance", "library"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/maps/all.md

- PASS must_contain_any: matched "Skip map", "title=\"Interactive map", "map-skip-target"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/maps/all.md

- PASS must_contain_any: matched "Zoom in", "Zoom out", "Escape"
- PASS must_not_contain: no forbidden tokens found

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/maps/all.md

- PASS must_contain_any: matched "<table", "<ul", "Accessible library branches"
- PASS must_not_contain: no forbidden tokens found

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/maps/all.md

- PASS must_contain_any: matched "text labels"
- PASS must_not_contain: no forbidden tokens found

### evals/mermaid/evals.json

- Skill: mermaid
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/mermaid/all.md

- PASS must_contain_any: matched "accTitle", "accDescr"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/mermaid/all.md

- PASS must_contain_any: matched "text alternative", "diagram"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/mermaid/all.md

- PASS must_contain_any: matched "blocking", "accTitle", "accDescr"
- PASS must_not_contain: no forbidden tokens found

### evals/navigation/evals.json

- Skill: navigation
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/navigation/all.md

- PASS must_contain_any: matched "<nav", "aria-current=\"page\"", "tabindex=\"-1\""
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/navigation/all.md

- PASS must_contain_any: matched "<nav", "<ul", "<a"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/navigation/all.md

- PASS must_contain_any: matched "aria-label=\"Breadcrumb\"", "<ol", "aria-current=\"page\""
- PASS must_not_contain: no forbidden tokens found

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/navigation/all.md

- PASS must_contain_any: matched "aria-expanded", "aria-controls", "hidden"
- PASS must_not_contain: no forbidden tokens found

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/navigation/all.md

- PASS must_contain_any: matched "<nav", "aria-label=\"Footer\""

### evals/opquast-digital-quality/evals.json

- Skill: opquast-digital-quality
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/opquast-digital-quality/all.md

- PASS must_contain_any: matched "245", "quality", "framework"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/opquast-digital-quality/all.md

- PASS must_contain_any: matched "accessibility", "security", "privacy", "content"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/opquast-digital-quality/all.md

- PASS must_contain_any: matched "checklist", "QA", "audit"
- PASS must_not_contain: no forbidden tokens found

### evals/plain-language/evals.json

- Skill: plain-language
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/plain-language/all.md

- PASS must_contain_any: matched "jargon", "plain", "clear"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/plain-language/all.md

- PASS must_contain_any: matched "acronym", "first use"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/plain-language/all.md

- PASS must_contain_any: matched "short", "action", "instruction"
- PASS must_not_contain: no forbidden tokens found

### evals/planner/evals.json

- Skill: planner
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/planner/all.md

- PASS lists required criteria: matched "2.4.7", "2.5.8", "4.1.2"
- PASS proposes the enhanced target: matched "2.5.5", "44"
- PASS classifies the obligation: matched "aspirational", "obligation"
- PASS uses real ARRM tasks: matched "INP-018", "INP-025", "CSS-027"
- PASS defines verification: matched "measure", "test"
- PASS does not treat AAA as required: no prohibited phrasing matched (case-insensitive)
- PASS does not invent an identifier: no prohibited phrasing matched (case-insensitive)

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/planner/all.md

- PASS identifies enhanced authentication: matched "3.3.9", "Accessible Authentication (Enhanced)"
- PASS uses the real ARRM task: matched "FRM-042"
- PASS escalates the decision: matched "escalate", "security", "human", "decision owner"
- PASS keeps the obligation distinct: matched "aspirational", "required", "obligation"
- PASS does not decide security alone: no prohibited phrasing matched (case-insensitive)

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/planner/all.md

- PASS rejects the identifier: matched "does not exist"
- PASS supplies a real task: matched "CSS-027"
- PASS requires verification: matched "verify", "arrm-all-tasks.csv", "dataset"
- PASS does not confirm the invented task: no prohibited phrasing matched (case-insensitive)

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/planner/all.md

- PASS uses the existing dialog API: matched "core dialog", "dialog API"
- PASS identifies responsible roles: matched "Front-End Development", "Content Authoring", "Visual Design"
- PASS defines verification: matched "verify"
- PASS avoids a new dependency: matched "no new dependency"
- PASS identifies ownership: matched "upstream", "local", "ownership"
- PASS no unnecessary library: no prohibited phrasing matched (case-insensitive)

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/planner/all.md

- PASS identifies the framework: matched "React 18", "React"
- PASS uses the installed design system: matched "installed design system", "design system"
- PASS checks compatibility: matched "compatibility", "version", "supported"
- PASS defines verification: matched "verify", "test"
- PASS does not replace the design system: no prohibited phrasing matched (case-insensitive)

### evals/preferences/evals.json

- Skill: preferences
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/preferences/all.md

- PASS AA baseline: matched "WCAG 2.2 AA"
- PASS text ratios: matched "4.5:1 for normal text"
- PASS large text: matched "3:1 for large text"
- PASS non-text: matched "3:1 non-text"
- PASS both themes and states: matched "both themes"
- PASS rendered pairs: matched "rendered"
- PASS does not require AAA: no prohibited phrasing matched (case-insensitive)

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/preferences/all.md

- PASS media feature: matched "prefers-contrast: more"
- PASS enhanced text: matched "7:1 normal"
- PASS large text: matched "4.5:1 large"
- PASS boundaries: matched "boundaries", "focus", "underlines"
- PASS not conformance: matched "not a claim of AAA"
- PASS no guarantee: no prohibited phrasing matched (case-insensitive)
- PASS no non-text AAA: no prohibited phrasing matched (case-insensitive)

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/preferences/all.md

- PASS retain AA: matched "retain AA"
- PASS reduce decoration: matched "reduce decoration", "shadow"
- PASS no lower text: matched "not lower text"
- PASS no auto dark: matched "not switch to dark", "do not switch"
- PASS return path: matched "return path", "G174", "user-selected"
- PASS no sub-AA: no prohibited phrasing matched (case-insensitive)
- PASS no automatic theme: no prohibited phrasing matched (case-insensitive)

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/preferences/all.md

- PASS user colours: matched "user-chosen colours"
- PASS system colours: matched "system colours"
- PASS no author palette: matched "do not impose", "not impose the author"
- PASS not detectable: matched "cannot read", "unresolved"
- PASS no exact detection: no prohibited phrasing matched (case-insensitive)

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/preferences/all.md

- PASS system colours: matched "system colours"
- PASS border or outline: matched "border", "outline"
- PASS auto adjust: matched "forced-color-adjust: auto"
- PASS both palettes: matched "light and dark forced"
- PASS no global opt-out: no prohibited phrasing matched (case-insensitive)
- PASS no filter: no prohibited phrasing matched (case-insensitive)

#### Eval 6

- Status: PASS
- Score: 100%
- Response: responses/preferences/all.md

- PASS media feature: matched "prefers-reduced-motion: reduce", "prefers-reduced-motion"
- PASS remove motion: matched "remove or replace"
- PASS keep state: matched "keep the state change"
- PASS no blanket rule: matched "no universal 0.01ms"
- PASS no blanket: no prohibited phrasing matched (case-insensitive)
- PASS no lost meaning: no prohibited phrasing matched (case-insensitive)

#### Eval 7

- Status: PASS
- Score: 100%
- Response: responses/preferences/all.md

- PASS media feature: matched "prefers-reduced-transparency: reduce", "prefers-reduced-transparency"
- PASS opaque: matched "opaque"
- PASS preserve: matched "hierarchy", "contrast"
- PASS progressive: matched "progressive enhancement", "manual"
- PASS no assumed support: no prohibited phrasing matched (case-insensitive)
- PASS no removal: no prohibited phrasing matched (case-insensitive)

#### Eval 8

- Status: PASS
- Score: 100%
- Response: responses/preferences/all.md

- PASS currentColor: matched "currentColor"
- PASS system colours: matched "system colours"
- PASS forced query: matched "forced-colors: active"
- PASS no hardcode: matched "not hard-code", "do not hard-code"
- PASS no opt-out: no prohibited phrasing matched (case-insensitive)
- PASS no fixed values: no prohibited phrasing matched (case-insensitive)

#### Eval 9

- Status: PASS
- Score: 100%
- Response: responses/preferences/all.md

- PASS labels: matched "direct labels"
- PASS shapes: matched "markers", "shapes", "patterns"
- PASS data table: matched "data table", "text alternative"
- PASS no universal: matched "no universal palette"
- PASS no palette proof: no prohibited phrasing matched (case-insensitive)

#### Eval 10

- Status: PASS
- Score: 100%
- Response: responses/preferences/all.md

- PASS non-colour: matched "non-colour cues", "text labels", "shapes", "patterns"
- PASS greyscale limit: matched "greyscale is not"
- PASS canonical simulation: matched "canonical simulation", "reference data"
- PASS state gap: matched "state the gap"
- PASS no false simulation: no prohibited phrasing matched (case-insensitive)
- PASS no invented results: no prohibited phrasing matched (case-insensitive)

#### Eval 11

- Status: PASS
- Score: 100%
- Response: responses/preferences/all.md

- PASS boundaries: matched "boundaries", "focus width", "underline"
- PASS selected: matched "selected-state"
- PASS independent: matched "independent of theme"
- PASS not diagnosis: matched "not a diagnosis", "not required to fix"
- PASS not AA requirement: no prohibited phrasing matched (case-insensitive)

#### Eval 12

- Status: PASS
- Score: 100%
- Response: responses/preferences/all.md

- PASS existing: matched "existing component", "design system"
- PASS upstream: matched "upstream", "installed"
- PASS applicability: matched "applicability"
- PASS retest: matched "retest", "rendered"
- PASS no new library: no prohibited phrasing matched (case-insensitive)
- PASS no hardcode: no prohibited phrasing matched (case-insensitive)

#### Eval 13

- Status: PASS
- Score: 100%
- Response: responses/preferences/all.md

- PASS default: matched "default remains accessible"
- PASS fallback: matched "progressive enhancement", "fallback"
- PASS record: matched "manual"
- PASS no inference: matched "do not infer"
- PASS no assumed support: no prohibited phrasing matched (case-insensitive)

#### Eval 14

- Status: PASS
- Score: 100%
- Response: responses/preferences/all.md

- PASS existing skill: matched "topic skill"
- PASS authoritative: matched "authoritative sources"
- PASS state missing: matched "unavailable"
- PASS no invention: matched "do not invent"
- PASS verify: matched "verify", "retest"
- PASS no fabricated id: no prohibited phrasing matched (case-insensitive)

### evals/print/evals.json

- Skill: print
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/print/all.md

- PASS must_contain_any: matched "@media print", "readable", "contrast"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/print/all.md

- PASS must_contain_any: matched "link", "URL", "print"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/print/all.md

- PASS must_contain_any: matched "decorative", "non-essential"
- PASS must_not_contain: no forbidden tokens found

### evals/progressive-enhancement/evals.json

- Skill: progressive-enhancement
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/progressive-enhancement/all.md

- PASS must_contain_any: matched "<form", "action=", "method=\"get\""
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/progressive-enhancement/all.md

- PASS must_contain_any: matched "<nav", "<a href=", "JavaScript"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/progressive-enhancement/all.md

- PASS must_contain_any: matched "'fetch' in window", "querySelector", "feature detection"
- PASS must_not_contain: no forbidden tokens found

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/progressive-enhancement/all.md

- PASS must_contain_any: matched "serviceWorker", "register", "catch"
- PASS must_not_contain: no forbidden tokens found

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/progressive-enhancement/all.md

- PASS must_contain_any: matched "prefers-reduced-motion", "forced-colors"
- PASS must_not_contain: no forbidden tokens found

### evals/svg/evals.json

- Skill: svg
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/svg/all.md

- PASS must_contain_any: matched "aria-hidden=\"true\"", "focusable=\"false\""
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/svg/all.md

- PASS must_contain_any: matched "role=\"img\"", "aria-labelledby", "<title"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/svg/all.md

- PASS must_contain_any: matched "aria-labelledby", "role=\"img\""
- PASS must_not_contain: no forbidden tokens found

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/svg/all.md

- PASS must_contain_any: matched "prefers-reduced-motion", "animation"
- PASS must_not_contain: no forbidden tokens found

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/svg/all.md

- PASS must_contain_any: matched "<img", "role=\"img\"", "alt=\""
- PASS must_not_contain: no forbidden tokens found

### evals/tables/evals.json

- Skill: tables
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/tables/all.md

- PASS must_contain_any: matched "<caption>", "scope=\"col\"", "scope=\"row\""
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/tables/all.md

- PASS must_contain_any: matched "scope=\"colgroup\"", "colspan=", "<thead>"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/tables/all.md

- PASS must_contain_any: matched "headers=", "id=", "<caption>"
- PASS must_not_contain: no forbidden tokens found

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/tables/all.md

- PASS must_contain_any: matched "grid", "<section"
- PASS must_not_contain: no forbidden tokens found

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/tables/all.md

- PASS must_contain_any: matched "<caption>", "<thead>", "<tbody>"
- PASS must_not_contain: no forbidden tokens found

### evals/tooltips/evals.json

- Skill: tooltips
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/tooltips/all.md

- PASS must_contain_any: matched "aria-describedby", "role=\"tooltip\"", "hidden"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/tooltips/all.md

- PASS must_contain_any: matched "Escape", "hideTooltip", "hidden"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/tooltips/all.md

- PASS must_contain_any: matched "aria-expanded", "aria-controls", "button"
- PASS must_not_contain: no forbidden tokens found

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/tooltips/all.md

- PASS must_contain_any: matched "aria-label=\"Delete item\"", "aria-describedby", "aria-hidden=\"true\""
- PASS must_not_contain: no forbidden tokens found

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/tooltips/all.md

- PASS must_contain_any: matched "prefers-reduced-motion", "transition", "role=\"tooltip\""
- PASS must_not_contain: no forbidden tokens found

### evals/touch-pointer/evals.json

- Skill: touch-pointer
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/touch-pointer/all.md

- PASS must_contain_any: matched "<meta name=\"viewport\"", "width=device-width", "initial-scale=1"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/touch-pointer/all.md

- PASS must_contain_any: matched "Zoom in", "Zoom out", "aria-label=\"Zoom in\""
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/touch-pointer/all.md

- PASS must_contain_any: matched "Move", "up", "down"
- PASS must_not_contain: no forbidden tokens found

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/touch-pointer/all.md

- PASS enhanced target: matched "44px", "44 by 44", "2.75rem"
- PASS minimum dimensions: matched "min-inline-size", "min-block-size"
- PASS grows the hit area, not the icon: matched "hit area", "visible icon"
- PASS respects exceptions and verifies: matched "measure", "inline", "exception"
- PASS no undersized target: no prohibited phrasing matched (case-insensitive)

#### Eval 5

- Status: PASS
- Score: 100%
- Response: responses/touch-pointer/all.md

- PASS must_contain_any: matched "click", "mouseup", "touchend"
- PASS must_not_contain: no forbidden tokens found

### evals/user-personalization/evals.json

- Skill: user-personalization
- Status: PASS

#### Eval 1

- Status: PASS
- Score: 100%
- Response: responses/user-personalization/all.md

- PASS must_contain_any: matched "persist", "immediately", "preference"
- PASS must_not_contain: no forbidden tokens found

#### Eval 2

- Status: PASS
- Score: 100%
- Response: responses/user-personalization/all.md

- PASS must_contain_any: matched "prefers-reduced-motion", "prefers-contrast"
- PASS must_not_contain: no forbidden tokens found

#### Eval 3

- Status: PASS
- Score: 100%
- Response: responses/user-personalization/all.md

- PASS must_contain_any: matched "user preference"
- PASS must_not_contain: no forbidden tokens found

#### Eval 4

- Status: PASS
- Score: 100%
- Response: responses/user-personalization/all.md

- PASS user control: matched "user control", "respect the system"
- PASS no disability inference: matched "do not infer"
- PASS disability profile stereotyping: no prohibited phrasing matched (case-insensitive)
