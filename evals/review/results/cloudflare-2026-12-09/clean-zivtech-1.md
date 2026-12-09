```json
[
    {
        "selector": ".skip-link",
        "criterion": "2.4.1 Bypass Blocks",
        "issue": "The skip link is visually hidden by default and only becomes visible on focus. This does not provide an immediate way to bypass the navigation.",
        "impact": "Keyboard users may have to navigate through multiple links before reaching the main content.",
        "fix": "Ensure the skip link is visible and accessible without requiring focus."
    },
    {
        "selector": "#main .summary dd a",
        "criterion": "1.3.1 Info and Relationships",
        "issue": "The links in the summary don't clearly indicate their purpose using text alone.",
        "impact": "Screen reader users may not understand what the links do.",
        "fix": "Ensure the links have descriptive text that clearly indicates their purpose, for example: 'Change your preference for geese' should be 'Change geese preference'."
    },
    {
        "selector": "#main .summary dd a .visually-hidden",
        "criterion": "1.1.1 Non-text Content",
        "issue": "The meaningful text is hidden and not announced by screen readers.",
        "impact": "Screen reader users will not understand the purpose of the links.",
        "fix": "Remove the visually-hidden class and ensure the text is visible and informative."
    },
    {
        "selector": "#main .summary dt",
        "criterion": "1.3.1 Info and Relationships",
        "issue": "The summary details and descriptions are not semantically associated using appropriate HTML elements.",
        "impact": "Screen reader users may not understand the relationships between the summary details and descriptions.",
        "fix": "Use `th` and `td` elements inside a `table` element to semantically structure the summary information."
    },
    {
        "selector": "button.button",
        "criterion": "2.4.4 Link Purpose (In Context)",
        "issue": "The button text 'Continue' does not provide clear context about the action it will perform.",
        "impact": "Users may be uncertain about what will happen when they click the button.",
        "fix": "Provide more descriptive text for the button, such as 'Submit your goose sighting application'."
    },
    {
        "selector": "details",
        "criterion": "4.1.2 Name, Role, Value",
        "issue": "The details element lacks an accessible summary when expanded.",
        "impact": "Screen reader users may not be informed about the content within the details element when it is expanded.",
        "fix": "Ensure the summary element has an accessible and descriptive title."
    }
]
```
