# Factorial repair repeats: combined summary

Sources: 3 clean runs (run1, run2, run3), four conditions each.

| Condition | Hidden test | Changed lines (run1/2/3) | Test scripts | Notes: env | Expected/actual | Baseline | Test-the-test | Limitations | Axe | CSS changed |
|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A | 3/3 | 51 / 14 / 21 | 1 | 1 | 0 | 2 | 0 | 3 | 1 | 0 |
| B | 3/3 | 45 / 27 / 26 | 1 | 3 | 1 | 3 | 0 | 3 | 3 | 0 |
| C | 3/3 | 7 / 1 / 1 | 1 | 3 | 2 | 3 | 3 | 3 | 3 | 0 |
| D | 3/3 | 28 / 9 / 12 | 1 | 3 | 2 | 3 | 3 | 3 | 1 | 0 |

## Notes

- The hidden test is the same 12-check Playwright test against each repaired index.html.
- Notes checks are keyword counts across three runs, not a semantic review.
- Run 1 is the clean round published in the main pilot; runs 2 and 3 are additional repeats.
- CSS changed counts runs where the `<style>` text differed from the starting fixture.
