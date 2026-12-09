Review the attached HTML page for WCAG 2.2 AA accessibility defects.

Return a JSON array of findings. Each finding must have:

- `selector`: a CSS selector for the affected element;
- `criterion`: the WCAG success criterion;
- `issue`: what is wrong;
- `impact`: who is affected and how;
- `fix`: a concrete repair.

Do not rewrite the page. Do not invent selectors, values, or test results. If
there are no findings, return `[]`. Return only the JSON array.
