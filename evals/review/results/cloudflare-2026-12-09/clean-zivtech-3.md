```json
[
    {
        "selector": "div.summary__row",
        "criterion": "1.3.1 Info and Relationships",
        "issue": "Data cell and its label are not programmatically associated.",
        "impact": "Screen reader users may not understand the relationship between data cells and their labels.",
        "fix": "Ensure each data term (dt) is programmatically associated with its corresponding data description (dd)."
    },
    {
        "selector": "a[href='#main']",
        "criterion": "2.4.4 Link Purpose (In Context)",
        "issue": "Links with the same visible text point to the same destination.",
        "impact": "Users who rely on screen readers may not understand the context of the links.",
        "fix": "Provide unique and descriptive link text or use `aria-label` or `title` to clarify the purpose of each link."
    },
    {
        "selector": "button.button",
        "criterion": "4.1.3 Status Messages",
        "issue": "There are no status messages to inform users about the progress of their actions.",
        "impact": "Users may not know if their actions (e.g., form submission) have been processed successfully.",
        "fix": "Add `aria-live` regions to announce the result of the form submission."
    }
]
```
