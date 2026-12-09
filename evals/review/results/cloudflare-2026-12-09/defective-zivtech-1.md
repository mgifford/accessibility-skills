```json
[
    {
        "selector": "div.summary__row dd a span.visually-hidden",
        "criterion": "1.3.1 Info and Relationships",
        "issue": "Visually hidden text for link changes is not descriptive enough for screen readers",
        "impact": "Screen reader users may not understand what they are changing when they follow the 'Change' link.",
        "fix": "Provide more descriptive text within the <span class='visually-hidden'>. For example: 'Change your answer for whether you like geese'."
    },
    {
        "selector": ".button",
        "criterion": "2.4.11 Focus Not Obscured",
        "issue": "When focused, the button has an outline and box-shadow that may not be clearly visible.",
        "impact": "Keyboard users may have difficulty locating the focused button, especially in high contrast modes.",
        "fix": "Ensure that the focus indicator is highly contrasting and visible. Consider using a solid color outline, such as 'outline: 3px solid red;', and remove or reduce the box-shadow."
    }
]
```
