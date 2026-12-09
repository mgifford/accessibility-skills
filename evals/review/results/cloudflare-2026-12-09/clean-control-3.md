```json
[
    {
        "selector": "a",
        "criterion": "1.3.1 Info and Relationships",
        "issue": "Links do not have discernible text",
        "impact": "Screen reader users may not understand the purpose of the links",
        "fix": "Ensure all links have discernible text, for example by using aria-label or changing the link text."
    },
    {
        "selector": "input,select,textarea,button",
        "criterion": "1.3.5 Identify Input Purpose",
        "issue": "No input fields present",
        "impact": "Autofill functionality and accessibility features rely on input purposes being identified",
        "fix": "Add autofill attributes to input fields to identify their purpose, for example: input[type='email'] with autofill='email'."
    }
]
```
