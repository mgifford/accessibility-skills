# Reports

This directory stores persisted outputs from the eval runner.

Run:

```bash
npm run report:evals
```

The command writes:

- `reports/eval-report.json`
- `reports/eval-report.md`

Those two files are regenerated from the current manifests and matching response
files under `responses/<skill-name>/`. The report checks stored-response wording
against deterministic substring assertions. It does not invoke a model, and a
passing score is not evidence of agent behaviour or accessibility quality.

`eval-requirements.json` and `eval-requirements.md` are an older snapshot
produced by an earlier tool. The current runner does not regenerate them, and
their counts no longer match the manifests. Treat them as historical: the
manifests in `evals/` are authoritative. Do not cite their counts as current.
