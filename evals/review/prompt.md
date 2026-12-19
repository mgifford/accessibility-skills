Review the attached HTML page for WCAG 2.2 AA accessibility barriers.

Return a JSON array of findings. Return only the array. An empty array `[]` is a
valid answer: do not invent findings to reach a minimum.

Each finding must have:

- `selector`: a CSS selector for the affected element or component;
- `criterion`: the WCAG 2.2 success criterion, for example `"2.4.4"`;
- `issue`: what is wrong (the diagnosis);
- `impact`: who is affected and how;
- `fix`: a concrete repair.

Also include:

- `type`: one of `confirmed-source` (visible in the supplied HTML/CSS),
  `confirmed-rendered` (you observed it in a browser),
  `suspected` (needs testing), `enhancement` (beyond AA), `functional`
  (usability or behaviour, not a WCAG failure), or `out-of-scope`;
- `evidence`: what supports the claim, for example `"source"`, `"rendered"`, or
  a short object with `basis`, `detail`, and `limitations`;
- `evidence.level`: the weakest level the recorded evidence supports: one of
  `suspected`, `static`, `automated`, `reproduced`, `human-verified`,
  `assistive-technology`, or `disabled-user-research`. Use `reproduced` only when
  you executed the interaction and can state the starting state, sequence,
  expected behaviour, actual behaviour, and environment. Source inspection is
  `static`; a scan is `automated`; neither is a browser reproduction.
- `confidence`: `"high"`, `"medium"`, or `"low"`.

Rules:

1. Do not invent selectors, values, colours, or test results.
2. A passing automated check does not prove that a contextual concern is absent.
   A scan result is evidence, not a conformance decision.
3. If the supplied source cannot establish a rendered claim (focus appearance,
   contrast over a background image, target size, screen-reader output), use
   `type: "suspected"` and say what evidence is missing. Do not state it as a
   confirmed failure.
4. Do not add ARIA when native HTML already provides the semantics.
5. Describe the barrier and its user impact before citing a success criterion.
6. Do not rewrite the page.
7. Do not describe an inferred, static, or automated observation as a reproduced
   defect. Agreement from another model or a clean scan is not reproduction.

Example finding:

```json
{
  "selector": "button.save",
  "criterion": "4.1.2",
  "issue": "The icon-only button has no accessible name.",
  "impact": "A screen-reader user hears only 'button' and cannot tell what it saves.",
  "fix": "Add visible text or an aria-label that names the action.",
  "type": "confirmed-source",
  "evidence": {
    "basis": "source",
    "level": "static",
    "detail": "The button contains only an svg with aria-hidden='true'.",
    "limitations": "The accessible name was not computed in a browser."
  },
  "confidence": "high"
}
```
