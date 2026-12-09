# Repair pilot: Drupal 11 dialog (2026-12-08)

Actual model outputs from the A/D pilot, preserved as evidence. They are not
hand-authored fixtures.

- Model: `deepseek-account/deepseek-flash` (DeepSeek-V4.1-Flash)
- Harness: DSH 0.2.2-rc.5 subagents
- Fixture: [`evals/fixtures/drupal-dialog-11/`](../../fixtures/drupal-dialog-11/)
- Results and limitations:
  [`docs/REPAIR_EVALUATION_RESULTS.md`](../../../docs/REPAIR_EVALUATION_RESULTS.md)

`run3-pilot/` contains the clean A/D pilot. `run4-catalogue/` contains the A–E run
against the published catalogue. Two earlier attempts were discarded before the
pilot because the fixture leaked the intended fix or mixed two runtime models;
their outputs are not preserved here and must not be cited as results.
Statements inside the response files are the model's claims, not independently
verified findings.
