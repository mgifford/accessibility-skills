# Goose repair evaluation

A rendered repair-precision case against
[`mgifford/record-a-goose-sighting`](https://github.com/mgifford/record-a-goose-sighting),
pinned at commit `fef5019`.

The app intentionally contains accessibility defects and publishes a machine-readable
defect registry. That makes it a useful repair target: an agent must fix the
named defects without rewriting unrelated content or “fixing” the exercise.

## Case

`cases/check-your-answers.md` targets two declared defects on
`steps/check-your-answers/`:

- `check-heading-order` — heading level jump from `h1` to `h3`;
- `check-hidden-change-text` — visually hidden change text says “biscuits” and
  “cake” instead of naming the field.

The expected repair is surgical:

- change the first `h3` after the `h1` to `h2`;
- replace the two incorrect hidden labels with the field names;
- leave the rest of the page, links, form and details intact.

## Run

```bash
export GOOSE_REPO=/path/to/record-a-goose-sighting
node tests/test-goose-repair.mjs
```

The evaluator:

1. checks the unmodified baseline fails the two expectations;
2. applies the documented reference patch in memory and checks it passes;
3. optionally evaluates a saved model output with
   `--response /path/to/response.html`.

If `GOOSE_REPO` is absent and no sibling checkout exists, the test reports that
the external target is unavailable and exits successfully without claiming a
result. It does not clone, install, or modify the app.

## Save a model response

Use `scripts/compare-evals.mjs` with a prompt from `cases/` and the desired
skills, then extract the complete HTML from the response into a temporary file.
Evaluate it with:

```bash
node tests/test-goose-repair.mjs --response /tmp/goose-check-answers.html
```

The result is evidence for the named DOM conditions only. It is not a WCAG
conformance result, and it does not cover the other 63 declared defects, visual
regressions, keyboard behaviour, or assistive technology.
