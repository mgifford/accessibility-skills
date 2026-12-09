```json
[
    {
        "selector": ".skip-link",
        "criterion": "2.4.1 Bypass Blocks",
        "issue": "The skip link does not provide a visible focus indicator by default.",
        "impact": "Users who rely on keyboard navigation may not see the focus indicator clearly, making it difficult to use the skip link effectively.",
        "fix": "Ensure the skip link is visible by default or provide a visible focus indicator."
    },
    {
        "selector": "a[href='#main']",
        "criterion": "2.4.4 Link Purpose (In Context)",
        "issue": "The link text 'Change' does not clearly describe the destination or purpose of the link.",
        "impact": "Users who rely on screen readers may not understand the purpose of the link without additional context.",
        "fix": "Make the link text more descriptive, such as 'Change your goose details' or 'Edit the date you saw the goose'."
    },
    {
        "selector": "h3",
        "criterion": "1.3.1 Info and Relationships",
        "issue": "The heading level 'h3' is used, but there is no 'h2' heading in between 'h1' and 'h3'.",
        "impact": "Screen reader users may not understand the hierarchical structure of the content.",
        "fix": "Use appropriate heading levels to reflect the content structure, such as changing 'h3' to 'h2'."
    }
]
```
