# Engineering evidence exchange

**Status:** proposed interfaces. No cross-project integration has been executed.
No external repository was modified.

The rule is: reference the producer's evidence; do not copy it, and do not
upgrade its meaning. A scanner observation stays a scanner observation. A human
adjudication stays human. A release evidence record stays a release evidence
record.

## Reference shape

A run record may contain references such as:

```json
{
  "references": {
    "openScans": {
      "producer": "mgifford/open-scans",
      "revision": "bda662d",
      "artifact": "a11y-observation/1",
      "id": "record-the-observation-id",
      "scope": "the URL and page state"
    },
    "wcagSpine": {
      "producer": "mgifford/wcag-spine",
      "revision": "c3d771d",
      "dataset": "1.1.0",
      "entityId": "record-the-entity-id"
    },
    "designSystemLab": {
      "producer": "mgifford/design-system-lab",
      "revision": "5ae5517",
      "fixture": "record-the-fixture-id",
      "run": "record-the-lab-run"
    },
    "drupalCoreLab": {
      "producer": "mgifford/drupal-core-lab",
      "revision": "5287341",
      "experiment": "record-the-experiment-id"
    },
    "openacrReleaseEvidence": {
      "producer": "mgifford/openacr-release-evidence",
      "revision": "e2023ac",
      "report": "reports/drupal-core-11.4.12/summary.json"
    },
    "oln": {
      "producer": "mgifford/oln",
      "record": "record-the-oln-record-id",
      "snapshot": "record-the-snapshot-id"
    }
  }
}
```

The exact fields are illustrative here. Each producer's schema remains
authoritative; this repository does not define a universal evidence schema.

## Reference validator

The example file [`evals/engineering/evidence-references.example.json`](../evals/engineering/evidence-references.example.json)
records references, not evidence content. Validate it with:

```bash
npm run validate:references
```

The validator checks the producer allowlist, a 40-character Git revision where
applicable, scope, retrieval date, status and limitations. It rejects embedded
`report`, `content`, `records`, `body` or `html` fields so a producer's evidence
is not copied into the record.

## Inspected interfaces

| Producer | Revision | Actual interface inspected | Use |
|---|---|---|---|
| ACCESSIBILITY.md | `60497ed` | Canonical guidance, preference policy, repair catalogue | Reference by owner/topic; do not copy |
| Open Scans | `bda662d` | `a11y-observation/1`, assessment and review-decision schemas | Reference an observation; keep engine provenance |
| Design System Lab | `5ae5517` | `data/coverage.json`, `data/sources.lock.json`, reports, Guidepup transcripts | Reference component fixtures and coverage; do not copy the lab |
| Drupal Core Lab | `5287341` | Experiment reports, reproduction steps, before/after evidence | Reference an experiment for regression material |
| OpenACR Release Evidence | `e2023ac` | `evidence.json`, `summary.json`, `openacr.yaml`, validation records | Reference a release report; do not generate a competing ACR |
| WCAG Spine | `c3d771d` | Relationship dataset `1.1.0`, stable entity ids, verification methods | Resolve expectation ids when an offline interface is available |

These are point-in-time capabilities. Re-check the revision before relying on a
field.

## What not to do

- Do not copy an Open Scans report into an evaluation record.
- Do not turn an axe result into a reproduced or human-verified defect.
- Do not use a Design System Lab fixture as if it were the product under test.
- Do not use a Drupal Core Lab result outside its Drupal revision.
- Do not claim an OpenACR record as a conformance certificate.
- Do not add a second general-purpose evidence schema.
- Do not treat an OLN lesson as a finding; it is reviewed knowledge with its own
  snapshot and verification state.

## Proposed minimum adapter

1. Read the producer's pinned artifact.
2. Copy only the identifier, revision, scope and a short limitation note.
3. Keep the producer's status vocabulary separate from this repository's
   `passed`/`failed`/`not-tested` vocabulary.
4. Record the retrieval date and the person or tool that retrieved it.
5. If the producer's artifact cannot be fetched, record `not-tested` or
   `unavailable`; do not infer.

## Gaps

- No adapter code exists yet.
- No producer has agreed to a reference format.
- The Open Scans observation id and WCAG Spine entity id are not mapped to the
  expectation registry.
- No release-readiness run has been executed.
