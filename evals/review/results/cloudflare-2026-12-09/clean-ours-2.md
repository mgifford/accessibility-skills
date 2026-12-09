```json
[
    {
        "selector": "button.button",
        "criterion": "2.5.8 Target Size (Minimum)",
        "issue": "The button does not have a minimum target size of 44x44 CSS pixels.",
        "impact": "Users with motor disabilities may have difficulty accurately interacting with the button.",
        "fix": "Increase the minimum block size of the button to 44 pixels."
    },
    {
        "selector": "a",
        "criterion": "2.4.4 Link Purpose (In Context)",
        "issue": "Links do not have descriptive text. They currently say 'Change' which is insufficient.",
        "impact": "Screen reader users and users with cognitive disabilities may struggle to understand the purpose of the link without context.",
        "fix": "Provide descriptive link text. For example, instead of 'Change', use 'Change your preference for geese.'"
    },
    {
        "selector": ".summary__row dd:last-child a",
        "criterion": "1.3.1 Info and Relationships",
        "issue": "The visually hidden text is not semantically associated with the link.",
        "impact": "Screen reader users may not understand the full context of the link.",
        "fix": "Ensure the visually hidden text is semantically associated with the link, for example using `aria-label` or `aria-labelledby`."
    },
    {
        "selector": "details summary",
        "criterion": "1.3.1 Info and Relationships",
        "issue": "The `details` and `summary` elements lack descriptive text.",
        "impact": "Screen reader users may not understand the purpose or content of the details section without context.",
        "fix": "Provide descriptive text for the `summary` element."
    },
    {
        "selector": "form",
        "criterion": "3.3.2 Labels or Instructions",
        "issue": "The form does not have labels for the submit button.",
        "impact": "Users relying on screen readers may not understand the purpose of the button.",
        "fix": "Add a label for the form button, either using a `<label>` for the button or `aria-label`."
    },
    {
        "selector": "body",
        "criterion": "1.4.3 Contrast (Minimum)",
        "issue": "The focus outline and offset colors may not have sufficient contrast against the background in dark mode.",
        "impact": "Users with visual impairments may struggle to see focus indicators, especially in dark mode.",
        "fix": "Ensure the focus outline and offset colors have a minimum contrast ratio of 3:1 against the background in all themes."
    }
]
```
