```json
[
    {
        "selector": ".summary__row dd a",
        "criterion": "2.4.4 Link Purpose (In Context)",
        "issue": "The links 'Change' do not have enough context to convey their purpose.",
        "impact": "Users relying on screen readers may not understand the purpose of the link without additional context.",
        "fix": "Provide descriptive link text or include the visually hidden text directly within the anchor tag."
    },
    {
        "selector": "h3",
        "criterion": "1.3.1 Info and Relationships",
        "issue": "The use of `h3` is not nested within an `h2`, which can confuse the document structure.",
        "impact": "Users relying on screen readers may have difficulty navigating the document.",
        "fix": "Replace `h3` with `h2` to maintain correct heading hierarchy."
    }
]
```
