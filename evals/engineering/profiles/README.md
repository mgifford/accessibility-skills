# Model capability profiles

A profile is specific to one model version, harness, methodology and environment.
It reports counts per capability and condition. It has no aggregate score and is
not a leaderboard.

- Schema: [`model-profile.schema.json`](./model-profile.schema.json)
- Illustrative shape: [`example-model.json`](./example-model.json) (marked
  `illustrative: true`; all counts are zero and must not be cited as a finding)

Build a profile from normalized run records:

```bash
node scripts/build-model-profile.mjs --input runs.json --out profile.json
```

Input shape:

```json
{
  "model": { "id": "example", "version": "record-actual", "provider": "example" },
  "harness": { "name": "example", "version": "record-actual" },
  "methodologyVersion": "1.0.0",
  "evaluatedAt": "2026-12-09",
  "runs": [
    {
      "scenario": "theme-aware-website",
      "condition": "baseline",
      "assertions": [
        { "requirementId": "theme.contrast", "status": "failed" }
      ]
    }
  ]
}
```

Statuses are `passed`, `failed`, `not-tested`, `not-applicable`, `inconclusive`
and `execution-error`. A profile count is not a statistical estimate. No profile
has been populated from a real run in this phase.
