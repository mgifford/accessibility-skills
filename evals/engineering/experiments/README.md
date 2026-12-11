# Engineering experiments

This directory holds experiment definitions, not results.

## Guidance ablation

[`guidance-ablation.json`](./guidance-ablation.json) defines eight coherent
instruction groups for future controlled ablation:

- forced colours;
- reduced motion;
- native controls;
- focus management;
- manual testing;
- regression prevention;
- upstream-first remediation;
- release accountability.

Each group records the instruction files, expectations, hypothesis, removal risk
and lifecycle status. All groups are currently `untested`. A group is not a claim
that the instruction is effective, redundant or safe to remove.

Validate with:

```bash
npm run validate:ablation
```

Removing or reducing guidance requires the preconditions in the methodology:
multiple scenarios, repeated runs, multiple models where available, held-out
tasks, regression testing and human review. The definitions do not meet those
preconditions by existing.
