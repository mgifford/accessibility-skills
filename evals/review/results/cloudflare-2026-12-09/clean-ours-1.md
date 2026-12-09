```json
[
    {
        "selector": "a",
        "criterion": "1.3.1 Info and Relationships",
        "issue": "The `<a>` tag does not have a discernible text alternative for screen reader users.",
        "impact": "Users who rely on screen readers may not understand the purpose of the links.",
        "fix": "Ensure that each link has descriptive text and that visually hidden text serves as a context-dependent help."
    },
    {
        "selector": "form",
        "criterion": "1.3.1 Info and Relationships",
        "issue": "The form does not have a descriptive label or title.",
        "impact": "Users who rely on screen readers might not know what the form is for.",
        "fix": "Add a `<legend>` or `<label>` to describe the purpose of the form."
    },
    {
        "selector": "button.button",
        "criterion": "1.3.1 Info and Relationships",
        "issue": "The button does not have a discernible text alternative.",
        "impact": "Users who rely on screen readers may not understand the purpose of the button.",
        "fix": "Ensure the button text is descriptive, and provide a meaningful text alternative."
    },
    {
        "selector": "summary",
        "criterion": "1.3.1 Info and Relationships",
        "issue": "The `<summary>` element lacks a discernible text alternative.",
        "impact": "Users who rely on screen readers may not understand the purpose of the details summary.",
        "fix": "Ensure that the `<summary>` element provides a clear and descriptive text."
    }
]
```
