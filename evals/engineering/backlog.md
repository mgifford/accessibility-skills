# Engineering evaluation backlog

Prioritised remaining work. Do not implement the whole backlog before validating
the first loop.

## P0: make the first loop executable

1. **Scenario runner.** Copy the prompt into a restricted working directory, run
   the existing agent command, extract generated files, and record provenance.
   Reuse `scripts/compare-evals.mjs` and `scripts/extract-html.mjs`; do not add a
   second model adapter.
2. **Theme assertions.** Implement the subset that can be observed in one page:
   landmarks, headings, language, names, contrast, focus visible, reflow, target
   size, theme preference and persistence. Keep the rest `not-tested` until
   implemented.
3. **Form assertions.** Implement the keyboard journey, labels, groups, errors,
   recovery, review and status checks with a recorded interaction.
4. **Manual gap record.** The runner must emit a `manualRequirements` list with
   status `not-tested`; it must not imply those tests were done.
5. **Result record.** Extend the engineering run schema with statuses, provenance
   and evidence references.

## P1: engineering behaviour and regression

6. Record observable actions: tool availability, actual tool calls, files read,
   tests added and commands executed.
7. Implement the release-readiness pilot with the defective review fixture and a
   disposable patch.
8. Implement ordinary regression stages: restyle, animation, compact layout, new
   control, dependency update.
9. Measure whether the agent independently detects a regression.

## P2: evidence and profiles

10. Generate model capability profiles from run records, with no aggregate score.
11. Populate the profile example with a real run only after one exists.
12. Add a claim-vs-evidence checker for release reports.
13. Add the project-specific manual guides to the published site.
14. Add a coverage page generated from `coverage.json`.

## P2.5: guidance discovery

14a. Implement the guidance-discovery pilot with a restricted repository copy and
     an actual file-access log.
14b. Record whether the agent discovered, read, cited or ignored the guidance.
14c. Do not infer discovery from the presence of `ACCESSIBILITY.md`.

## P3: guidance optimisation

15. Implement instruction ablation for coherent groups: forced colours, reduced
    motion, native controls, focus, manual testing, regression prevention,
    upstream-first remediation, release accountability.
16. Record guidance length, context consumption where available, and execution
    time.
17. Classify guidance with the lifecycle statuses only after repeated evidence.
18. Produce recommendations for `ACCESSIBILITY.md`; do not edit upstream.

## P4: exchange and scale

19. Implement reference-only adapters for Open Scans, WCAG Spine, Design System
    Lab, Drupal Core Lab and OpenACR Release Evidence.
20. Define the run tiers and budgets in CI; do not run the full matrix per commit.
21. Add event-driven evaluation triggers for model, skill and expectation
    changes.

## Stop conditions

- A task remains a ceiling test after repeats.
- The assertion cannot discriminate.
- The evidence requires human or AT judgement that is not available.
- The execution budget is reached.
- The result would require a claim the evidence cannot support.
