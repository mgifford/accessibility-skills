# Model capability profiles

A profile is specific to one model version, harness, methodology and environment.
It reports counts per capability and condition. It has no aggregate score and is
not a leaderboard.

- Schema: [`model-profile.schema.json`](./model-profile.schema.json)
- Illustrative shape: [`example-model.json`](./example-model.json) (marked
  `illustrative: true`; all counts are zero and must not be cited as a finding)
- One exploratory live profile (published at `reports/site/profiles.html`):
  [`live-deepseek-flash-2026-12-10.json`](./live-deepseek-flash-2026-12-10.json)
  (five exploratory runs: theme baseline, theme guided, dynamic-form baseline, dynamic-form guided and one guided repeat;
  no repeats, no statistical comparison, not a model ranking)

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
and `execution-error`. A profile count is not a statistical estimate. The live
profile is one run: it describes observed behaviour in that run, not the model
family or a general capability.
