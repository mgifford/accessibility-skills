```json
[
    {
        "selector": "dt",
        "criterion": "WCAG 1.3.1 Info and Relationships",
        "issue": "Missing use of semantic HTML for definition lists",
        "impact": "Screen reader users may not understand the relationship between terms and their definitions",
        "fix": "Use `<dl>`, `<dt>`, and `<dd>` tags correctly instead of wrapping them in `<div>` elements."
    },
    {
        "selector": "details",
        "criterion": "WCAG 1.3.1 Info and Relationships",
        "issue": "The `details` element does not have sufficient ARIA roles",
        "impact": "Screen reader users might not understand that this section is interactive",
        "fix": "Ensure the `details` and `summary` elements have the correct ARIA attributes to clearly indicate their purpose."
    },
    {
        "selector": "form",
        "criterion": "WCAG 2.4.7 Focus Visible",
        "issue": "Form elements do not have a consistent focus indicator",
        "impact": "Keyboard users may struggle to identify the currently focused element",
        "fix": "Ensure all interactive elements have a visible focus indicator with good color contrast."
    },
    {
        "selector": "button.button",
        "criterion": "WCAG 4.1.2 Name, Role, Value",
        "issue": "Button does not have a textual content",
        "impact": "Screen reader users will not understand the purpose of the button",
        "fix": "Ensure the button has visible and clear text content."
    }
]
```
