```json
[
    {
        "selector": "a.skip-link",
        "criterion": "2.4.7",
        "issue": "The skip link does not have a visible focus indicator when not focused.",
        "impact": "Keyboard users may not be able to see where they are on the page.",
        "fix": "Add a visible focus indicator to the skip link, for example, by setting `outline: 3px solid var(--focus);`"
    },
    {
        "selector": "a.skip-link:focus",
        "criterion": "2.4.7",
        "issue": "The `inset-block-start` property changes the focus state position, potentially disrupting the user experience.",
        "impact": "Keyboard users may experience confusion as the skip link moves unexpectedly when focused.",
        "fix": "Remove or adjust the `inset-block-start` property to keep the skip link's position consistent."
    },
    {
        "selector": ".summary dt",
        "criterion": "1.3.1",
        "issue": "The `<dt>` elements within the `.summary` class do not have associated `<dd>` elements clearly defining their terms.",
        "impact": "Screen reader users may have difficulty understanding the relationships between terms and their definitions.",
        "fix": "Ensure that each `<dt>` element has the corresponding `<dd>` element immediately following it."
    },
    {
        "selector": "dd a",
        "criterion": "2.4.4",
        "issue": "The links within the `<dd>` elements have generic text such as 'Change' which does not describe the purpose of the link.",
        "impact": "Screen reader users may not understand the purpose of the link without additional context.",
        "fix": "Provide descriptive link text that clearly describes the action that will be taken, for example, 'Change your biscuit preference', 'Change goose type', 'Change sighting date'."
    },
    {
        "selector": ".summary__row",
        "criterion": "1.4.11",
        "issue": "The grid layout may not provide sufficient contrast between grid items for users with low vision.",
        "impact": "Users with visual impairments may have difficulty distinguishing between different parts of the summary row.",
        "fix": "Ensure that there is sufficient contrast between grid items, such as by adding background colors or borders with appropriate contrast."
    },
    {
        "selector": "button.button",
        "criterion": "2.4.7",
        "issue": "The button does not have a visible focus indicator when not focused.",
        "impact": "Keyboard users may not be able to see where they are on the page when navigating with the keyboard.",
        "fix": "Add a visible focus indicator to the button, for example, by setting `outline: 3px solid var(--focus);`"
    },
    {
        "selector": "button.button",
        "criterion": "2.5.3",
        "issue": "The minimum size of the button is 44 pixels, but the content within the button might not occupy enough space to meet the target size requirements.",
        "impact": "Users with motor disabilities may find it difficult to interact with the button accurately.",
        "fix": "Ensure that the button itself occupies at least 44x44 pixels area, including padding and any icons."
    }
]
```
