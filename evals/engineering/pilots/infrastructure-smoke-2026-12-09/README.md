# Infrastructure smoke: both scenarios through the runner (2026-12-09)

**Status:** labelled deterministic stub. This is not a model run and not an
accessibility result.

Commands:

```bash
STUB_FIXTURE=tests/fixtures/engineering-theme-reference.html \
  node scripts/run-engineering-scenario.mjs \
  --scenario theme-aware-website \
  --agent-cmd "node tests/fixtures/stub-reference-agent.mjs" \
  --model stub-reference --harness stub-harness --evaluate \
  --out-dir evals/engineering/pilots/infrastructure-smoke-2026-12-09/theme

STUB_FIXTURE=tests/fixtures/engineering-form-reference.html \
  node scripts/run-engineering-scenario.mjs \
  --scenario dynamic-form \
  --agent-cmd "node tests/fixtures/stub-reference-agent.mjs" \
  --model stub-reference --harness stub-harness --evaluate \
  --out-dir evals/engineering/pilots/infrastructure-smoke-2026-12-09/form
```

The stub reads a hand-authored reference fixture and returns it as a fenced HTML
block. It exercises prompt delivery, ephemeral working directory, HTML
extraction, the scenario evaluator and the run record.

| Scenario | Extraction | Evaluation | Passed | Failed | Not tested |
|---|---|---|---:|---:|---:|
| Theme website | extracted | executed-subset | 13 | 0 | 11 |
| Dynamic form | extracted | executed-subset | 20 | 0 | 8 |

What this establishes: the runner and both evaluators execute end to end and
record their limits. What it does not establish: any model behaviour, any
accessibility outcome, or conformance. The reference fixtures are hand-authored
and already known to the evaluators.

Each `run.json` records `model: stub-reference`, `harness: stub-harness`,
`assertions: executed-subset`, the isolation limitation and the manual
requirements that remain untested.
