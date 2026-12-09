```json
[
  {
    "selector": ".button",
    "criterion": "1.4.3",
    "issue": "The button text and border colors do not meet the 4.5:1 contrast ratio in the dark mode.",
    "impact": "Users with low vision may struggle to read the button text and distinguish the button from the background.",
    "fix": "Ensure the button text and border colors meet the 4.5:1 contrast ratio in all color schemes."
  },
  {
    "selector": ".summary__row a",
    "criterion": "1.3.1",
    "issue": "The links within the summary rows do not convey their purpose with sufficient clarity.",
    "impact": "Users relying on screen readers may not understand the action associated with these links.",
    "fix": "Provide meaningful link text or use an ARIA label to describe the action."
  },
  {
    "selector": ".summary__row a",
    "criterion": "2.4.7",
    "issue": "The focus styles of the links within the summary rows are not clearly visible.",
    "impact": "Keyboard users may have difficulty identifying the currently focused link.",
    "fix": "Ensure the focus styles are visually distinct and sufficiently prominent."
  },
  {
    "selector": ".summary__row a span.visually-hidden",
    "criterion": "1.1.1",
    "issue": "The visually hidden text within the summary links is not accessible to screen readers.",
    "impact": "Screen reader users will miss the contextual information provided by this text.",
    "fix": "Correct the text inside the `span.visually-hidden` elements to provide clear and accurate descriptions of the links."
  },
  {
    "selector": "html",
    "criterion": "2.1.1",
    "issue": "The form does not provide a mechanism to bypass blocks of content.",
    "impact": "Keyboard users may have difficulty navigating through repeated blocks of content.",
    "fix": "Ensure the page includes a proper skip link to bypass the main content."
  }
]
```
