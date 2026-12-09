```json
[
  {
    "selector": "dt",
    "criterion": "1.3.1 Info and Relationships",
    "issue": "Form labels are not associated with input fields clearly.",
    "impact": "Screen reader users may not understand which input fields correspond to the label.",
    "fix": "Use the `<label>` element with a `for` attribute or the `aria-labelledby` attribute to associate labels with their corresponding form inputs."
  },
  {
    "selector": ".summary",
    "criterion": "4.1.2 Name, Role, Value",
    "issue": "The summary rows do not have accessible labels.",
    "impact": "Screen reader users may not understand the content of each row in the summary.",
    "fix": "Use `aria-labelledby` or `aria-describedby` to associate the summary rows with accessibility text."
  },
  {
    "selector": ".button",
    "criterion": "2.4.7 Focus Visible",
    "issue": "The focus indicator does not meet the minimum requirements for visibility.",
    "impact": "Keyboard-only users may have difficulty identifying which element is focused.",
    "fix": "Ensure the focus outline has a minimum perimeter of 2px and a contrast ratio of at least 3:1 against adjacent colors."
  },
  {
    "selector": ".skip-link",
    "criterion": "2.4.1 Bypass Blocks",
    "issue": "Skip link is visually hidden by default and only becomes visible on focus.",
    "impact": "Keyboard-only users may have difficulty finding the skip link.",
    "fix": "Ensure the skip link is always visible or provide sufficient contrast and spacing to make it easily discoverable."
  }
]
```
