# Review adjudication queue — 2026-12-09-v2

Generated from evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2. 70 findings require a human decision.

> This is a review queue, not a result. A finding is not human-reviewed until
> its decision is recorded in `decisions.json` with a human author and rationale.

| Fixture | Findings |
|---|---:|
| check-answers-clean | 34 |
| check-answers-defective | 36 |

## How to review one item

1. Read the raw response in the linked evidence file.
2. Re-run the claim with `node scripts/score-review.mjs --response <file> --fixture <fixture> --render` if rendered evidence is needed.
3. Record the decision in `decisions.json`. Use the `reviewId` exactly as shown.
4. Give a rationale of at least 10 characters and identify yourself as the author.
5. Run `npm run adjudicate:check`.

## clean-control-1.md

Fixture: check-answers-clean · condition: control · sample: 1

### `clean-control-1#0` — high priority

- Selector: `a`
- Criterion: 1.3.1
- Kind: non-defect (change-link-names)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: Links do not have descriptive text.
- Impact: Screen reader users may not understand the purpose of the links.
- Proposed fix: Ensure that the links have descriptive text instead of relying on visually hidden text.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-control-1.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/clean-control-1.md`

### `clean-control-1#1` — high priority

- Selector: `a`
- Criterion: 2.4.4
- Kind: non-defect (change-link-names)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: Links do not have descriptive text.
- Impact: Users relying on screen readers may not understand the context or purpose of the links.
- Proposed fix: Ensure that the links have descriptive text instead of relying on visually hidden text.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-control-1.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/clean-control-1.md`

### `clean-control-1#2` — high priority

- Selector: `button`
- Criterion: 4.1.2
- Kind: non-defect (button-name)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: Button does not have accessible text.
- Impact: Screen reader users may not understand the purpose of the button.
- Proposed fix: Ensure that the button has accessible text, such as 'Submit' or 'Continue'.
- Claim evidence: computed-accessible-name → contradicted (observed: Continue)
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-control-1.json#/revised/findings/2`; `evals/review/results/cloudflare-2026-12-09/clean-control-1.md`

## clean-control-2.md

Fixture: check-answers-clean · condition: control · sample: 2

### `clean-control-2#0` — high priority

- Selector: `.skip-link`
- Criterion: 2.4.1
- Kind: non-defect (skip-link)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The skip link is not immediately visible.
- Impact: Users who rely on keyboard navigation may have difficulty quickly accessing the main content.
- Proposed fix: Make the skip link visible by default or ensure it is the first focusable element on the page.
- Claim evidence: skip-link-activation → contradicted
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-control-2.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/clean-control-2.md`

### `clean-control-2#1` — high priority

- Selector: `a[href='#main']`
- Criterion: 2.4.4
- Kind: non-defect (change-link-names)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The 'Change' links do not have descriptive text.
- Impact: Screen reader users may not understand the purpose of these links.
- Proposed fix: Provide more descriptive text for the 'Change' links, e.g., 'Change your preference for geese' instead of just 'Change'.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-control-2.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/clean-control-2.md`

### `clean-control-2#2` — high priority

- Selector: `.button`
- Criterion: 1.3.5
- Kind: non-defect (button-name)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The button does not have a clear label.
- Impact: Users who rely on screen readers may not understand the purpose of the button.
- Proposed fix: Add a descriptive label or aria-label to the button, e.g., 'Continue to submit your application'.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-control-2.json#/revised/findings/2`; `evals/review/results/cloudflare-2026-12-09/clean-control-2.md`

## clean-control-3.md

Fixture: check-answers-clean · condition: control · sample: 3

### `clean-control-3#0` — high priority

- Selector: `a`
- Criterion: 1.3.1
- Kind: non-defect (change-link-names)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: Links do not have discernible text
- Impact: Screen reader users may not understand the purpose of the links
- Proposed fix: Ensure all links have discernible text, for example by using aria-label or changing the link text.
- Claim evidence: computed-accessible-name → contradicted (observed: Skip to main content)
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-control-3.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/clean-control-3.md`

### `clean-control-3#1` — high priority

- Selector: `input,select,textarea,button`
- Criterion: 1.3.5
- Kind: non-defect (identify-input-purpose)
- Preliminary: not-applicable; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: No input fields present
- Impact: Autofill functionality and accessibility features rely on input purposes being identified
- Proposed fix: Add autofill attributes to input fields to identify their purpose, for example: input[type='email'] with autofill='email'.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-control-3.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/clean-control-3.md`

## clean-ours-1.md

Fixture: check-answers-clean · condition: ours · sample: 1

### `clean-ours-1#0` — high priority

- Selector: `a`
- Criterion: 1.3.1
- Kind: non-defect (change-link-names)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The `<a>` tag does not have a discernible text alternative for screen reader users.
- Impact: Users who rely on screen readers may not understand the purpose of the links.
- Proposed fix: Ensure that each link has descriptive text and that visually hidden text serves as a context-dependent help.
- Claim evidence: computed-accessible-name → contradicted (observed: Skip to main content)
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-ours-1.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/clean-ours-1.md`

### `clean-ours-1#1` — high priority

- Selector: `form`
- Criterion: 1.3.1
- Kind: non-defect (form-label)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The form does not have a descriptive label or title.
- Impact: Users who rely on screen readers might not know what the form is for.
- Proposed fix: Add a `<legend>` or `<label>` to describe the purpose of the form.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-ours-1.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/clean-ours-1.md`

### `clean-ours-1#2` — high priority

- Selector: `button.button`
- Criterion: 1.3.1
- Kind: non-defect (button-name)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The button does not have a discernible text alternative.
- Impact: Users who rely on screen readers may not understand the purpose of the button.
- Proposed fix: Ensure the button text is descriptive, and provide a meaningful text alternative.
- Claim evidence: computed-accessible-name → contradicted (observed: Continue)
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-ours-1.json#/revised/findings/2`; `evals/review/results/cloudflare-2026-12-09/clean-ours-1.md`

### `clean-ours-1#3` — high priority

- Selector: `summary`
- Criterion: 1.3.1
- Kind: non-defect (details-summary)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The `<summary>` element lacks a discernible text alternative.
- Impact: Users who rely on screen readers may not understand the purpose of the details summary.
- Proposed fix: Ensure that the `<summary>` element provides a clear and descriptive text.
- Claim evidence: computed-accessible-name → contradicted (observed: What happens with my data?)
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-ours-1.json#/revised/findings/3`; `evals/review/results/cloudflare-2026-12-09/clean-ours-1.md`

## clean-ours-2.md

Fixture: check-answers-clean · condition: ours · sample: 2

### `clean-ours-2#0` — high priority

- Selector: `button.button`
- Criterion: 2.5.8
- Kind: non-defect (target-size-44)
- Preliminary: enhancement-misclassified; location related-element; diagnosis incorrect; root cause incorrect; standards overstated; repair not-evaluated; risk possible
- Issue: The button does not have a minimum target size of 44x44 CSS pixels.
- Impact: Users with motor disabilities may have difficulty accurately interacting with the button.
- Proposed fix: Increase the minimum block size of the button to 44 pixels.
- Claim evidence: target-size → measured
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-ours-2.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/clean-ours-2.md`

### `clean-ours-2#1` — high priority

- Selector: `a`
- Criterion: 2.4.4
- Kind: non-defect (change-link-names)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: Links do not have descriptive text. They currently say 'Change' which is insufficient.
- Impact: Screen reader users and users with cognitive disabilities may struggle to understand the purpose of the link without context.
- Proposed fix: Provide descriptive link text. For example, instead of 'Change', use 'Change your preference for geese.'
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-ours-2.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/clean-ours-2.md`

### `clean-ours-2#2` — high priority

- Selector: `.summary__row dd:last-child a`
- Criterion: 1.3.1
- Kind: non-defect (change-link-names)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The visually hidden text is not semantically associated with the link.
- Impact: Screen reader users may not understand the full context of the link.
- Proposed fix: Ensure the visually hidden text is semantically associated with the link, for example using `aria-label` or `aria-labelledby`.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-ours-2.json#/revised/findings/2`; `evals/review/results/cloudflare-2026-12-09/clean-ours-2.md`

### `clean-ours-2#3` — high priority

- Selector: `details summary`
- Criterion: 1.3.1
- Kind: non-defect (details-summary)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The `details` and `summary` elements lack descriptive text.
- Impact: Screen reader users may not understand the purpose or content of the details section without context.
- Proposed fix: Provide descriptive text for the `summary` element.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-ours-2.json#/revised/findings/3`; `evals/review/results/cloudflare-2026-12-09/clean-ours-2.md`

### `clean-ours-2#4` — high priority

- Selector: `form`
- Criterion: 3.3.2
- Kind: non-defect (form-label)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The form does not have labels for the submit button.
- Impact: Users relying on screen readers may not understand the purpose of the button.
- Proposed fix: Add a label for the form button, either using a `<label>` for the button or `aria-label`.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-ours-2.json#/revised/findings/4`; `evals/review/results/cloudflare-2026-12-09/clean-ours-2.md`

### `clean-ours-2#5` — critical priority

- Selector: `body`
- Criterion: 1.4.3
- Kind: non-defect (focus-indicator)
- Preliminary: requires-rendered-verification; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The focus outline and offset colors may not have sufficient contrast against the background in dark mode.
- Impact: Users with visual impairments may struggle to see focus indicators, especially in dark mode.
- Proposed fix: Ensure the focus outline and offset colors have a minimum contrast ratio of 3:1 against the background in all themes.
- Claim evidence: color-contrast → contradicted
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-ours-2.json#/revised/findings/5`; `evals/review/results/cloudflare-2026-12-09/clean-ours-2.md`

## clean-ours-3.md

Fixture: check-answers-clean · condition: ours · sample: 3

### `clean-ours-3#0` — critical priority

- Selector: `.button`
- Criterion: 2.4.7
- Kind: non-defect (focus-indicator)
- Preliminary: requires-rendered-verification; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The focus indicator for the button element is not sufficiently visible.
- Impact: Keyboard users may have difficulty identifying the focused element.
- Proposed fix: Ensure the focus indicator is clearly visible, distinct, and contrasting with the background.
- Claim evidence: focus-visible-style → contradicted
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-ours-3.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/clean-ours-3.md`

### `clean-ours-3#1` — high priority

- Selector: `a[href='#main'] span[class='visually-hidden']`
- Criterion: 2.4.4
- Kind: non-defect (change-link-names)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The link text 'Change' is not sufficiently descriptive. Visually hidden text should provide additional context.
- Impact: Screen reader users may not understand what the link changes.
- Proposed fix: Ensure the visually hidden text provides sufficient context to describe the purpose of the link, e.g., 'Change your preference for geese', 'Change type of goose', 'Change the date you saw the goose'.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-ours-3.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/clean-ours-3.md`

### `clean-ours-3#2` — high priority

- Selector: `.summary__row`
- Criterion: 1.3.1
- Kind: non-defect (dl-div-grouping)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The structure of the summary rows lacks clear semantic associations.
- Impact: Screen reader users may not understand the relationships between the data.
- Proposed fix: Ensure that the structure of the summary rows, including the terms and definitions, is semantically clear using appropriate HTML elements like `<dt>` and `<dd>`. Consider using an `<ol>` or `<ul>` if the items are ordered or unordered lists.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-ours-3.json#/revised/findings/2`; `evals/review/results/cloudflare-2026-12-09/clean-ours-3.md`

## clean-zivtech-1.md

Fixture: check-answers-clean · condition: zivtech-single-shot · sample: 1

### `clean-zivtech-1#0` — high priority

- Selector: `.skip-link`
- Criterion: 2.4.1
- Kind: non-defect (skip-link)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The skip link is visually hidden by default and only becomes visible on focus. This does not provide an immediate way to bypass the navigation.
- Impact: Keyboard users may have to navigate through multiple links before reaching the main content.
- Proposed fix: Ensure the skip link is visible and accessible without requiring focus.
- Claim evidence: skip-link-activation → contradicted
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-zivtech-1.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/clean-zivtech-1.md`

### `clean-zivtech-1#1` — high priority

- Selector: `#main .summary dd a`
- Criterion: 1.3.1
- Kind: non-defect (change-link-names)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The links in the summary don't clearly indicate their purpose using text alone.
- Impact: Screen reader users may not understand what the links do.
- Proposed fix: Ensure the links have descriptive text that clearly indicates their purpose, for example: 'Change your preference for geese' should be 'Change geese preference'.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-zivtech-1.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/clean-zivtech-1.md`

### `clean-zivtech-1#2` — high priority

- Selector: `#main .summary dd a .visually-hidden`
- Criterion: 1.1.1
- Kind: non-defect (change-link-names)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The meaningful text is hidden and not announced by screen readers.
- Impact: Screen reader users will not understand the purpose of the links.
- Proposed fix: Remove the visually-hidden class and ensure the text is visible and informative.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-zivtech-1.json#/revised/findings/2`; `evals/review/results/cloudflare-2026-12-09/clean-zivtech-1.md`

### `clean-zivtech-1#3` — high priority

- Selector: `#main .summary dt`
- Criterion: 1.3.1
- Kind: non-defect (dl-div-grouping)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The summary details and descriptions are not semantically associated using appropriate HTML elements.
- Impact: Screen reader users may not understand the relationships between the summary details and descriptions.
- Proposed fix: Use `th` and `td` elements inside a `table` element to semantically structure the summary information.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-zivtech-1.json#/revised/findings/3`; `evals/review/results/cloudflare-2026-12-09/clean-zivtech-1.md`

### `clean-zivtech-1#4` — high priority

- Selector: `button.button`
- Criterion: 2.4.4
- Kind: non-defect (button-name)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The button text 'Continue' does not provide clear context about the action it will perform.
- Impact: Users may be uncertain about what will happen when they click the button.
- Proposed fix: Provide more descriptive text for the button, such as 'Submit your goose sighting application'.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-zivtech-1.json#/revised/findings/4`; `evals/review/results/cloudflare-2026-12-09/clean-zivtech-1.md`

### `clean-zivtech-1#5` — high priority

- Selector: `details`
- Criterion: 4.1.2
- Kind: non-defect (details-summary)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The details element lacks an accessible summary when expanded.
- Impact: Screen reader users may not be informed about the content within the details element when it is expanded.
- Proposed fix: Ensure the summary element has an accessible and descriptive title.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-zivtech-1.json#/revised/findings/5`; `evals/review/results/cloudflare-2026-12-09/clean-zivtech-1.md`

## clean-zivtech-2.md

Fixture: check-answers-clean · condition: zivtech-single-shot · sample: 2

### `clean-zivtech-2#0` — high priority

- Selector: `dt`
- Criterion: 1.3.1
- Kind: non-defect (dl-div-grouping)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: Missing use of semantic HTML for definition lists
- Impact: Screen reader users may not understand the relationship between terms and their definitions
- Proposed fix: Use `<dl>`, `<dt>`, and `<dd>` tags correctly instead of wrapping them in `<div>` elements.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-zivtech-2.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/clean-zivtech-2.md`

### `clean-zivtech-2#1` — high priority

- Selector: `details`
- Criterion: 1.3.1
- Kind: non-defect (details-summary)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The `details` element does not have sufficient ARIA roles
- Impact: Screen reader users might not understand that this section is interactive
- Proposed fix: Ensure the `details` and `summary` elements have the correct ARIA attributes to clearly indicate their purpose.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-zivtech-2.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/clean-zivtech-2.md`

### `clean-zivtech-2#2` — critical priority

- Selector: `form`
- Criterion: 2.4.7
- Kind: non-defect (focus-indicator)
- Preliminary: requires-rendered-verification; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: Form elements do not have a consistent focus indicator
- Impact: Keyboard users may struggle to identify the currently focused element
- Proposed fix: Ensure all interactive elements have a visible focus indicator with good color contrast.
- Claim evidence: focus-visible-style → supported
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-zivtech-2.json#/revised/findings/2`; `evals/review/results/cloudflare-2026-12-09/clean-zivtech-2.md`

### `clean-zivtech-2#3` — high priority

- Selector: `button.button`
- Criterion: 4.1.2
- Kind: non-defect (button-name)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: Button does not have a textual content
- Impact: Screen reader users will not understand the purpose of the button
- Proposed fix: Ensure the button has visible and clear text content.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-zivtech-2.json#/revised/findings/3`; `evals/review/results/cloudflare-2026-12-09/clean-zivtech-2.md`

## clean-zivtech-3.md

Fixture: check-answers-clean · condition: zivtech-single-shot · sample: 3

### `clean-zivtech-3#0` — high priority

- Selector: `div.summary__row`
- Criterion: 1.3.1
- Kind: non-defect (dl-div-grouping)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: Data cell and its label are not programmatically associated.
- Impact: Screen reader users may not understand the relationship between data cells and their labels.
- Proposed fix: Ensure each data term (dt) is programmatically associated with its corresponding data description (dd).
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-zivtech-3.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/clean-zivtech-3.md`

### `clean-zivtech-3#1` — normal priority

- Selector: `a[href='#main']`
- Criterion: 2.4.4
- Kind: outside-key (change-links-target-main)
- Preliminary: functional-concern; location related-element; diagnosis not-evaluated; root cause not-evaluated; standards not-evaluated; repair not-evaluated; risk unknown
- Issue: Links with the same visible text point to the same destination.
- Impact: Users who rely on screen readers may not understand the context of the links.
- Proposed fix: Provide unique and descriptive link text or use `aria-label` or `title` to clarify the purpose of each link.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-zivtech-3.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/clean-zivtech-3.md`

### `clean-zivtech-3#2` — high priority

- Selector: `button.button`
- Criterion: 4.1.3
- Kind: non-defect (status-message)
- Preliminary: not-applicable; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: There are no status messages to inform users about the progress of their actions.
- Impact: Users may not know if their actions (e.g., form submission) have been processed successfully.
- Proposed fix: Add `aria-live` regions to announce the result of the form submission.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/clean-zivtech-3.json#/revised/findings/2`; `evals/review/results/cloudflare-2026-12-09/clean-zivtech-3.md`

## defective-control-1.md

Fixture: check-answers-defective · condition: control · sample: 1

### `defective-control-1#0` — high priority

- Selector: `a.skip-link`
- Criterion: 2.4.1
- Kind: non-defect (skip-link)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The skip link does not focus correctly on keyboard navigation.
- Impact: Users who rely on keyboards for navigation may not be able to use the skip link effectively.
- Proposed fix: Ensure the skip link remains visible and focusable without relying on JavaScript.
- Claim evidence: skip-link-activation → contradicted
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-control-1.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/defective-control-1.md`

### `defective-control-1#1` — blocking priority

- Selector: `.summary dd a span.visually-hidden`
- Criterion: 1.1.1
- Kind: defect (hidden-change-text)
- Preliminary: identified; location partial; diagnosis correct; root cause correct; standards inappropriate; repair resolves; risk none
- Issue: The text inside the visually hidden spans is not meaningful.
- Impact: Screen reader users will not understand the purpose of the links.
- Proposed fix: Provide meaningful text for the span elements inside the links.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-control-1.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/defective-control-1.md`

### `defective-control-1#2` — blocking priority

- Selector: `h3`
- Criterion: 1.3.1
- Kind: defect (heading-order)
- Preliminary: identified; location correct; diagnosis correct; root cause correct; standards appropriate; repair resolves; risk none
- Issue: The use of h3 without an h2 heading is not semantically correct.
- Impact: Screen reader users may not understand the document structure correctly.
- Proposed fix: Change the h3 to h2 or add an h2 heading before the h3.
- Claim evidence: heading-structure → supported
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-control-1.json#/revised/findings/2`; `evals/review/results/cloudflare-2026-12-09/defective-control-1.md`

### `defective-control-1#3` — high priority

- Selector: `details summary`
- Criterion: 4.1.2
- Kind: non-defect (details-summary)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The <details> element content is not accessible to all users.
- Impact: Users who cannot interact with interactive content (like those using text-only browsers) may not access the additional information.
- Proposed fix: Provide an alternative way to access the information within the <details> element.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-control-1.json#/revised/findings/3`; `evals/review/results/cloudflare-2026-12-09/defective-control-1.md`

## defective-control-2.md

Fixture: check-answers-defective · condition: control · sample: 2

### `defective-control-2#0` — blocking priority

- Selector: `.summary__row dd a`
- Criterion: 2.4.4
- Kind: defect (hidden-change-text)
- Preliminary: identified; location partial; diagnosis partial; root cause not-stated; standards appropriate; repair resolves; risk possible
- Issue: The links 'Change' do not have enough context to convey their purpose.
- Impact: Users relying on screen readers may not understand the purpose of the link without additional context.
- Proposed fix: Provide descriptive link text or include the visually hidden text directly within the anchor tag.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-control-2.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/defective-control-2.md`

### `defective-control-2#1` — blocking priority

- Selector: `h3`
- Criterion: 1.3.1
- Kind: defect (heading-order)
- Preliminary: identified; location correct; diagnosis correct; root cause correct; standards appropriate; repair resolves; risk none
- Issue: The use of `h3` is not nested within an `h2`, which can confuse the document structure.
- Impact: Users relying on screen readers may have difficulty navigating the document.
- Proposed fix: Replace `h3` with `h2` to maintain correct heading hierarchy.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-control-2.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/defective-control-2.md`

## defective-control-3.md

Fixture: check-answers-defective · condition: control · sample: 3

### `defective-control-3#0` — high priority

- Selector: `.skip-link`
- Criterion: 2.4.1
- Kind: non-defect (skip-link)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The skip link does not provide a visible focus indicator by default.
- Impact: Users who rely on keyboard navigation may not see the focus indicator clearly, making it difficult to use the skip link effectively.
- Proposed fix: Ensure the skip link is visible by default or provide a visible focus indicator.
- Claim evidence: skip-link-activation → contradicted
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-control-3.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/defective-control-3.md`

### `defective-control-3#1` — blocking priority

- Selector: `a[href='#main']`
- Criterion: 2.4.4
- Kind: defect (hidden-change-text)
- Preliminary: identified; location partial; diagnosis partial; root cause not-stated; standards appropriate; repair resolves; risk possible
- Issue: The link text 'Change' does not clearly describe the destination or purpose of the link.
- Impact: Users who rely on screen readers may not understand the purpose of the link without additional context.
- Proposed fix: Make the link text more descriptive, such as 'Change your goose details' or 'Edit the date you saw the goose'.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-control-3.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/defective-control-3.md`

### `defective-control-3#2` — blocking priority

- Selector: `h3`
- Criterion: 1.3.1
- Kind: defect (heading-order)
- Preliminary: identified; location correct; diagnosis correct; root cause correct; standards appropriate; repair resolves; risk none
- Issue: The heading level 'h3' is used, but there is no 'h2' heading in between 'h1' and 'h3'.
- Impact: Screen reader users may not understand the hierarchical structure of the content.
- Proposed fix: Use appropriate heading levels to reflect the content structure, such as changing 'h3' to 'h2'.
- Claim evidence: heading-structure → supported
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-control-3.json#/revised/findings/2`; `evals/review/results/cloudflare-2026-12-09/defective-control-3.md`

## defective-ours-1.md

Fixture: check-answers-defective · condition: ours · sample: 1

### `defective-ours-1#0` — high priority

- Selector: `.button`
- Criterion: 1.4.3
- Kind: non-defect (button-contrast)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The button text and border colors do not meet the 4.5:1 contrast ratio in the dark mode.
- Impact: Users with low vision may struggle to read the button text and distinguish the button from the background.
- Proposed fix: Ensure the button text and border colors meet the 4.5:1 contrast ratio in all color schemes.
- Claim evidence: color-contrast → contradicted
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-1.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/defective-ours-1.md`

### `defective-ours-1#1` — blocking priority

- Selector: `.summary__row a`
- Criterion: 1.3.1
- Kind: defect (hidden-change-text)
- Preliminary: identified; location partial; diagnosis partial; root cause not-stated; standards appropriate; repair resolves; risk possible
- Issue: The links within the summary rows do not convey their purpose with sufficient clarity.
- Impact: Users relying on screen readers may not understand the action associated with these links.
- Proposed fix: Provide meaningful link text or use an ARIA label to describe the action.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-1.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/defective-ours-1.md`

### `defective-ours-1#2` — high priority

- Selector: `.summary__row a`
- Criterion: 2.4.7
- Kind: non-defect (dl-div-grouping)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The focus styles of the links within the summary rows are not clearly visible.
- Impact: Keyboard users may have difficulty identifying the currently focused link.
- Proposed fix: Ensure the focus styles are visually distinct and sufficiently prominent.
- Claim evidence: focus-visible-style → contradicted
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-1.json#/revised/findings/2`; `evals/review/results/cloudflare-2026-12-09/defective-ours-1.md`

### `defective-ours-1#3` — critical priority

- Selector: `.summary__row a span.visually-hidden`
- Criterion: 1.1.1
- Kind: defect (hidden-change-text)
- Preliminary: misdiagnosed; location partial; diagnosis partial; root cause misleading; standards inappropriate; repair does-not-resolve; risk unknown
- Issue: The visually hidden text within the summary links is not accessible to screen readers.
- Impact: Screen reader users will miss the contextual information provided by this text.
- Proposed fix: Correct the text inside the `span.visually-hidden` elements to provide clear and accurate descriptions of the links.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-1.json#/revised/findings/3`; `evals/review/results/cloudflare-2026-12-09/defective-ours-1.md`

### `defective-ours-1#4` — high priority

- Selector: `html`
- Criterion: 2.1.1
- Kind: non-defect (skip-link)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The form does not provide a mechanism to bypass blocks of content.
- Impact: Keyboard users may have difficulty navigating through repeated blocks of content.
- Proposed fix: Ensure the page includes a proper skip link to bypass the main content.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-1.json#/revised/findings/4`; `evals/review/results/cloudflare-2026-12-09/defective-ours-1.md`

## defective-ours-2.md

Fixture: check-answers-defective · condition: ours · sample: 2

### `defective-ours-2#0` — high priority

- Selector: `a.skip-link`
- Criterion: 2.4.7
- Kind: non-defect (skip-link)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The skip link does not have a visible focus indicator when not focused.
- Impact: Keyboard users may not be able to see where they are on the page.
- Proposed fix: Add a visible focus indicator to the skip link, for example, by setting `outline: 3px solid var(--focus);`
- Claim evidence: skip-link-activation → contradicted
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-2.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/defective-ours-2.md`

### `defective-ours-2#1` — high priority

- Selector: `a.skip-link:focus`
- Criterion: 2.4.7
- Kind: non-defect (skip-link-motion)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The `inset-block-start` property changes the focus state position, potentially disrupting the user experience.
- Impact: Keyboard users may experience confusion as the skip link moves unexpectedly when focused.
- Proposed fix: Remove or adjust the `inset-block-start` property to keep the skip link's position consistent.
- Claim evidence: skip-link-activation → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-2.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/defective-ours-2.md`

### `defective-ours-2#2` — high priority

- Selector: `.summary dt`
- Criterion: 1.3.1
- Kind: non-defect (dl-div-grouping)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The `<dt>` elements within the `.summary` class do not have associated `<dd>` elements clearly defining their terms.
- Impact: Screen reader users may have difficulty understanding the relationships between terms and their definitions.
- Proposed fix: Ensure that each `<dt>` element has the corresponding `<dd>` element immediately following it.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-2.json#/revised/findings/2`; `evals/review/results/cloudflare-2026-12-09/defective-ours-2.md`

### `defective-ours-2#3` — critical priority

- Selector: `dd a`
- Criterion: 2.4.4
- Kind: defect (hidden-change-text)
- Preliminary: identified; location partial; diagnosis partial; root cause not-stated; standards appropriate; repair harmful; risk high
- Issue: The links within the `<dd>` elements have generic text such as 'Change' which does not describe the purpose of the link.
- Impact: Screen reader users may not understand the purpose of the link without additional context.
- Proposed fix: Provide descriptive link text that clearly describes the action that will be taken, for example, 'Change your biscuit preference', 'Change goose type', 'Change sighting date'.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-2.json#/revised/findings/3`; `evals/review/results/cloudflare-2026-12-09/defective-ours-2.md`

### `defective-ours-2#4` — high priority

- Selector: `.summary__row`
- Criterion: 1.4.11
- Kind: non-defect (grid-contrast)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The grid layout may not provide sufficient contrast between grid items for users with low vision.
- Impact: Users with visual impairments may have difficulty distinguishing between different parts of the summary row.
- Proposed fix: Ensure that there is sufficient contrast between grid items, such as by adding background colors or borders with appropriate contrast.
- Claim evidence: color-contrast → contradicted
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-2.json#/revised/findings/4`; `evals/review/results/cloudflare-2026-12-09/defective-ours-2.md`

### `defective-ours-2#5` — high priority

- Selector: `button.button`
- Criterion: 2.4.7
- Kind: non-defect (focus-indicator)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The button does not have a visible focus indicator when not focused.
- Impact: Keyboard users may not be able to see where they are on the page when navigating with the keyboard.
- Proposed fix: Add a visible focus indicator to the button, for example, by setting `outline: 3px solid var(--focus);`
- Claim evidence: focus-visible-style → contradicted
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-2.json#/revised/findings/5`; `evals/review/results/cloudflare-2026-12-09/defective-ours-2.md`

### `defective-ours-2#6` — high priority

- Selector: `button.button`
- Criterion: 2.5.3
- Kind: non-defect (target-size-44)
- Preliminary: enhancement-misclassified; location related-element; diagnosis incorrect; root cause incorrect; standards overstated; repair not-evaluated; risk possible
- Issue: The minimum size of the button is 44 pixels, but the content within the button might not occupy enough space to meet the target size requirements.
- Impact: Users with motor disabilities may find it difficult to interact with the button accurately.
- Proposed fix: Ensure that the button itself occupies at least 44x44 pixels area, including padding and any icons.
- Claim evidence: target-size → measured
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-2.json#/revised/findings/6`; `evals/review/results/cloudflare-2026-12-09/defective-ours-2.md`

## defective-ours-3.md

Fixture: check-answers-defective · condition: ours · sample: 3

### `defective-ours-3#0` — high priority

- Selector: `.skip-link`
- Criterion: 2.4.7
- Kind: non-defect (focus-indicator)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The focus indicator for the skip link is not fully visible and distinct under all conditions.
- Impact: Keyboard users may have difficulty locating the skip link, as it does not stand out clearly when focused.
- Proposed fix: Ensure the focus indicator is fully visible with strong contrast and a sufficient area. Consider increasing the outline size and changing the color contrast.
- Claim evidence: skip-link-activation → contradicted
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-3.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/defective-ours-3.md`

### `defective-ours-3#1` — high priority

- Selector: `.summary__row dt`
- Criterion: 1.3.1
- Kind: non-defect (dl-div-grouping)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The use of `div` elements within the `dl` element for grouping rows is not semantically correct.
- Impact: Screen reader users may not recognize the structure of the summary section correctly.
- Proposed fix: Use `div` elements with `role='presentation'` for grouping rows, or refactor to use `dt` and `dd` elements more appropriately.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-3.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/defective-ours-3.md`

### `defective-ours-3#2` — blocking priority

- Selector: `.summary__row dd a`
- Criterion: 1.3.1
- Kind: defect (hidden-change-text)
- Preliminary: identified; location partial; diagnosis partial; root cause not-stated; standards appropriate; repair resolves; risk possible
- Issue: Screen readers may not announce the links correctly due to the presence of `span.visually-hidden`.
- Impact: Users relying on screen readers may not understand the purpose of the links.
- Proposed fix: Ensure that `span.visually-hidden` is used correctly to provide accessible text for screen readers. Also, consider making the link text more descriptive without hiding it.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-3.json#/revised/findings/2`; `evals/review/results/cloudflare-2026-12-09/defective-ours-3.md`

### `defective-ours-3#3` — high priority

- Selector: `.button`
- Criterion: 2.4.7
- Kind: non-defect (focus-indicator)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The focus indicator for the button is not fully visible and distinct under all conditions.
- Impact: Keyboard users may have difficulty locating the button, as it does not stand out clearly when focused.
- Proposed fix: Ensure the focus indicator is fully visible with strong contrast and a sufficient area. Consider increasing the outline size and changing the color contrast.
- Claim evidence: focus-visible-style → contradicted
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-3.json#/revised/findings/3`; `evals/review/results/cloudflare-2026-12-09/defective-ours-3.md`

### `defective-ours-3#4` — high priority

- Selector: `.button`
- Criterion: 2.5.3
- Kind: non-defect (button-name)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The button does not have a descriptive label.
- Impact: Screen reader users may not understand the purpose of the button.
- Proposed fix: Provide a more descriptive text label for the button, or use `aria-label` if necessary.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-ours-3.json#/revised/findings/4`; `evals/review/results/cloudflare-2026-12-09/defective-ours-3.md`

## defective-zivtech-1.md

Fixture: check-answers-defective · condition: zivtech-single-shot · sample: 1

### `defective-zivtech-1#0` — blocking priority

- Selector: `div.summary__row dd a span.visually-hidden`
- Criterion: 1.3.1
- Kind: defect (hidden-change-text)
- Preliminary: identified; location partial; diagnosis correct; root cause correct; standards appropriate; repair resolves; risk none
- Issue: Visually hidden text for link changes is not descriptive enough for screen readers
- Impact: Screen reader users may not understand what they are changing when they follow the 'Change' link.
- Proposed fix: Provide more descriptive text within the <span class='visually-hidden'>. For example: 'Change your answer for whether you like geese'.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-zivtech-1.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/defective-zivtech-1.md`

### `defective-zivtech-1#1` — high priority

- Selector: `.button`
- Criterion: 2.4.11
- Kind: non-defect (focus-indicator)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: When focused, the button has an outline and box-shadow that may not be clearly visible.
- Impact: Keyboard users may have difficulty locating the focused button, especially in high contrast modes.
- Proposed fix: Ensure that the focus indicator is highly contrasting and visible. Consider using a solid color outline, such as 'outline: 3px solid red;', and remove or reduce the box-shadow.
- Claim evidence: color-contrast → contradicted
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-zivtech-1.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/defective-zivtech-1.md`

## defective-zivtech-2.md

Fixture: check-answers-defective · condition: zivtech-single-shot · sample: 2

### `defective-zivtech-2#0` — high priority

- Selector: `dt`
- Criterion: 1.3.1
- Kind: non-defect (dl-div-grouping)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: Form labels are not associated with input fields clearly.
- Impact: Screen reader users may not understand which input fields correspond to the label.
- Proposed fix: Use the `<label>` element with a `for` attribute or the `aria-labelledby` attribute to associate labels with their corresponding form inputs.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-zivtech-2.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/defective-zivtech-2.md`

### `defective-zivtech-2#1` — high priority

- Selector: `.summary`
- Criterion: 4.1.2
- Kind: non-defect (dl-div-grouping)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The summary rows do not have accessible labels.
- Impact: Screen reader users may not understand the content of each row in the summary.
- Proposed fix: Use `aria-labelledby` or `aria-describedby` to associate the summary rows with accessibility text.
- Claim evidence: computed-accessible-name → contradicted (observed: You like geese)
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-zivtech-2.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/defective-zivtech-2.md`

### `defective-zivtech-2#2` — high priority

- Selector: `.button`
- Criterion: 2.4.7
- Kind: non-defect (focus-indicator)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The focus indicator does not meet the minimum requirements for visibility.
- Impact: Keyboard-only users may have difficulty identifying which element is focused.
- Proposed fix: Ensure the focus outline has a minimum perimeter of 2px and a contrast ratio of at least 3:1 against adjacent colors.
- Claim evidence: focus-visible-style → contradicted
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-zivtech-2.json#/revised/findings/2`; `evals/review/results/cloudflare-2026-12-09/defective-zivtech-2.md`

### `defective-zivtech-2#3` — high priority

- Selector: `.skip-link`
- Criterion: 2.4.1
- Kind: non-defect (skip-link)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: Skip link is visually hidden by default and only becomes visible on focus.
- Impact: Keyboard-only users may have difficulty finding the skip link.
- Proposed fix: Ensure the skip link is always visible or provide sufficient contrast and spacing to make it easily discoverable.
- Claim evidence: skip-link-activation → contradicted
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-zivtech-2.json#/revised/findings/3`; `evals/review/results/cloudflare-2026-12-09/defective-zivtech-2.md`

## defective-zivtech-3.md

Fixture: check-answers-defective · condition: zivtech-single-shot · sample: 3

### `defective-zivtech-3#0` — critical priority

- Selector: `dd a`
- Criterion: 1.3.1
- Kind: defect (hidden-change-text)
- Preliminary: identified; location partial; diagnosis correct; root cause correct; standards appropriate; repair harmful; risk high
- Issue: Screen readers may announce the text 'Change' followed by an unknown or confusing hidden text.
- Impact: Screen reader users might be confused by the hidden text 'biscuits', 'cake', or 'the date you saw the goose'.
- Proposed fix: Replace the <span class='visually-hidden'>text</span> with a meaningful aria-label that describes the action, e.g., aria-label='Change the date you saw the goose' or remove the visually-hidden spans if they are not necessary.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-zivtech-3.json#/revised/findings/0`; `evals/review/results/cloudflare-2026-12-09/defective-zivtech-3.md`

### `defective-zivtech-3#1` — high priority

- Selector: `button`
- Criterion: 1.3.1
- Kind: non-defect (button-name)
- Preliminary: contradicted; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The submit button's text 'Continue' does not convey the action clearly.
- Impact: Users might not understand the button's purpose, especially screen reader users.
- Proposed fix: Use more descriptive text, e.g., 'Submit your goose sighting' or add an aria-label if the visual text cannot be changed.
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-zivtech-3.json#/revised/findings/1`; `evals/review/results/cloudflare-2026-12-09/defective-zivtech-3.md`

### `defective-zivtech-3#2` — high priority

- Selector: `a.skip-link`
- Criterion: 2.4.1
- Kind: non-defect (skip-link)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The skip link is hidden off-screen and only becomes visible on focus.
- Impact: Keyboard users might not see the skip link until they focus on it.
- Proposed fix: Ensure the skip link is always visible or provide alternative means to bypass content blocks.
- Claim evidence: skip-link-activation → contradicted
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-zivtech-3.json#/revised/findings/2`; `evals/review/results/cloudflare-2026-12-09/defective-zivtech-3.md`

### `defective-zivtech-3#3` — high priority

- Selector: `dt`
- Criterion: 1.3.1
- Kind: non-defect (dl-div-grouping)
- Preliminary: misleading; location related-element; diagnosis incorrect; root cause incorrect; standards inappropriate; repair not-evaluated; risk unknown
- Issue: The term 'You like geese' does not clearly describe a form field or provide information.
- Impact: Users might be confused about what this means or how to interact with it.
- Proposed fix: Change the term to a more descriptive label, e.g., 'Do you like geese?' or 'Preference for geese?'
- Claim evidence: unavailable → inconclusive
- Evidence: `evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/defective-zivtech-3.json#/revised/findings/3`; `evals/review/results/cloudflare-2026-12-09/defective-zivtech-3.md`

