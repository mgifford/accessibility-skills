```json
[
    {
        "selector": "a.skip-link",
        "criterion": "2.4.1 Bypass Blocks",
        "issue": "The skip link does not focus correctly on keyboard navigation.",
        "impact": "Users who rely on keyboards for navigation may not be able to use the skip link effectively.",
        "fix": "Ensure the skip link remains visible and focusable without relying on JavaScript."
    },
    {
        "selector": ".summary dd a span.visually-hidden",
        "criterion": "1.1.1 Non-text Content",
        "issue": "The text inside the visually hidden spans is not meaningful.",
        "impact": "Screen reader users will not understand the purpose of the links.",
        "fix": "Provide meaningful text for the span elements inside the links."
    },
    {
        "selector": "h3",
        "criterion": "1.3.1 Info and Relationships",
        "issue": "The use of h3 without an h2 heading is not semantically correct.",
        "impact": "Screen reader users may not understand the document structure correctly.",
        "fix": "Change the h3 to h2 or add an h2 heading before the h3."
    },
    {
        "selector": "details summary",
        "criterion": "4.1.2 Name, Role, Value",
        "issue": "The <details> element content is not accessible to all users.",
        "impact": "Users who cannot interact with interactive content (like those using text-only browsers) may not access the additional information.",
        "fix": "Provide an alternative way to access the information within the <details> element."
    }
]
```
