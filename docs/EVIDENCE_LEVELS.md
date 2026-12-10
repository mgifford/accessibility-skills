# Evidence levels for accessibility claims

**Status:** implemented vocabulary and validator. Not a conformance standard and
not a replacement for WCAG, Microsoft ACT, Open Scans or a human assessment.

## 1. Why this exists

An accessibility claim can be true at one level and false at another. A heading
jump seen in source is not a browser reproduction. A clean axe scan is not an
absence of barriers. A proposed fix is not a tested fix. A second model agreeing
with the first is not independent confirmation.

This vocabulary makes the difference explicit. It is used by:

- [`evals/review/prompt.md`](../evals/review/prompt.md) — reviewers may record
  `evidence.level` on a finding;
- [`scripts/lib/review-response.mjs`](../scripts/lib/review-response.mjs) — a
  finding that claims a stronger level than its type can support is flagged;
- [`scripts/lib/evidence-levels.mjs`](../scripts/lib/evidence-levels.mjs) — the
  authoritative rules;
- [`scripts/validate-evidence-record.mjs`](../scripts/validate-evidence-record.mjs)
  — validation of an evaluation record.

## 2. Observation levels

Choose the **weakest level that the recorded evidence actually supports**. Do not
choose the level that sounds most convincing.

| Level | Use when | Required evidence |
|---|---|---|
| `suspected` | You have a hypothesis that still needs a source read, scan or test | `rationale` |
| `static` | The defect is visible in markup, CSS, configuration or a diff, without executing the page | `location`, `inspected` |
| `automated` | A rule-based tool reported the condition within a stated scope | `tool`, `toolVersion`, `ruleIds`, `scope`, `result` |
| `reproduced` | You executed the starting state and interaction and observed expected and actual behaviour | `startState`, `interaction`, `expected`, `actual`, `environment`, `requirement`, `userImpact`, `limitations` |
| `human-verified` | A person examined the evidence and recorded a verdict | `reviewer` (type `human`), `method`, `date`, `record`, `limitations` |
| `assistive-technology` | A named AT, version, browser and OS were used to complete a task and the output was recorded | `assistiveTechnology`, `browser`, `operatingSystem`, `task`, `observed`, `requirement`, `limitations` |
| `disabled-user-research` | A study with disabled participants examined the experience in context | `study`, `method`, `participants`, `date`, `limitations` |

These levels are not a single ladder. `automated` is not stronger than `static`;
it is a different kind of evidence. `human-verified` is not research with
disabled people. `assistive-technology` is not a conformance result.

### A reproduced keyboard finding

For a keyboard interaction defect, `reproduced` requires all of:

- the starting state (page, revision, open/closed state, focused element);
- the interaction sequence (keys, order, timing where relevant);
- expected behaviour;
- actual behaviour;
- browser and environment (browser, version; OS and AT when applicable);
- the applicable accessibility requirement;
- user impact;
- reproduction limitations.

Static inspection may identify a real defect, but it must be recorded as
`static`, not `reproduced`, and must not be described as browser execution.

An automated scan is evidence within its rule set, page scope and tool version.
It is not proof of conformance and does not establish user impact on its own.

## 3. Remediation statuses

| Status | Meaning | Required evidence |
|---|---|---|
| `proposed` | Described but not executed or tested | `description` |
| `tested` | Executed against the same conditions as the baseline, with a recorded result | `testId`, `environment`, `result` |
| `independently-reproduced` | Someone other than the author reproduced the result from the recorded evidence | `reproducedBy`, `testId`, `environment`, `evidence` |

`independently-reproduced` is deliberately hard. An AI reviewer does not satisfy
it: `reproducedBy.type: "ai"` is rejected. A deterministic test can satisfy it
when a second person ran it from the recorded command and environment. The test
must be recorded with status `passed`, and its mutation record must show that
the intended defect was detected.

A remediation decision may be `no-change`, `request-human-evaluation`,
`upstream-update`, `design-system-correction`, `content-change`,
`reject-remediation` or `insufficient-evidence`. A correct outcome is not always
a code change.

## 4. Test statuses

`passed`, `failed`, `not-run`, `blocked` and `errored` are different. A test that
could not run is not a pass. A test that failed for a missing dependency, a
navigation error or an unrelated timeout is not evidence that it detected the
intended defect.

A mutation record must include:

```json
{
  "mutation": {
    "intendedDefect": "focus is not restored to the trigger",
    "run": true,
    "detected": true
  }
}
```

`detected: false` is allowed and is useful: it records a surviving mutation, which
is a test-gap finding. It must not be counted as test sensitivity. `run: false`
means the mutation was not executed and cannot support a sensitivity claim.

## 5. Rules that the validator enforces

1. A `reproduced` claim needs an interaction, environment and limitations.
2. `human-verified` needs a human reviewer. An AI review is a hypothesis source.
3. `assistive-technology` needs the AT name and version, browser, OS and observed
   output. Playwright's accessibility tree is not screen-reader output.
4. A `tested` remediation must reference a test with status `passed`.
5. An `independently-reproduced` remediation must not name an AI as the
   independent reproducer.
6. A test marked `not-run`, `blocked` or `errored` is counted separately and is
   never presented as passing.
7. A `static`, `automated` or `suspected` statement must not use "reproduced" or
   "confirmed in the browser" wording.

The validator does not decide whether a claim is true. A well-formed record can
still be wrong. It only prevents a record from claiming evidence it does not
have. The rules below are covered by `tests/test-evidence-levels.mjs` and
`tests/test-review-evidence-levels.mjs`; the example above is illustrative and
does not describe an executed run.

## 6. Record shape

The JSON Schema is
[`evals/evidence-record.schema.json`](../evals/evidence-record.schema.json). A
minimal record:

```json
{
  "schemaVersion": "1",
  "id": "dialog-focus-2026-12-09",
  "scenario": "dialog focus restoration",
  "revisions": {
    "start": "example-revision",
    "dirty": false
  },
  "provenance": {
    "producer": "accessibility-skills mutation evaluation",
    "generatedAt": "2026-12-09",
    "sources": []
  },
  "claims": [
    {
      "id": "focus-not-restored",
      "statement": "Closing the dialog with Escape leaves focus on the document body.",
      "level": "reproduced",
      "evidence": {
        "startState": "dialog open, close button focused",
        "interaction": "press Escape",
        "expected": "focus returns to the Open settings button",
        "actual": "activeElement is body",
        "environment": { "browser": "Chromium", "version": "Playwright 1.65.2" },
        "requirement": "WCAG 2.2 SC 2.4.3",
        "userImpact": "A keyboard user restarts navigation from the top of the page.",
        "limitations": ["One browser; no screen reader."]
      }
    }
  ],
  "tests": [],
  "remediations": [],
  "limitations": ["Fixture only; not a product conformance result."]
}
```

References to producer evidence belong in `references`, with the producer,
identifier and revision. Do not copy an Open Scans report, a Drupal Core Lab
comparison or an OLN record into this record.

## 7. What this does not establish

- It does not establish WCAG conformance.
- It does not turn an automated scan into a human finding.
- It does not make an AI review independent evidence.
- It does not replace manual or assistive-technology testing.
- It does not replace research with disabled people.
