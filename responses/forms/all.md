# Forms Responses

## Eval 1

```html
<label for="email">Email</label>
<input id="email" type="email" required>
```

## Eval 2

```html
<p id="email-error" role="alert">Enter a valid email address.</p>
<input aria-invalid="true" aria-describedby="email-error">
```

## Eval 3

```html
<fieldset>
  <legend>Contact method</legend>
  <label><input type="radio" name="method" value="email"> Email</label>
</fieldset>
```

## Eval 4

```html
<label for="dob-day">Day</label>
<input id="dob-day" autocomplete="bday-day">
<label for="dob-month">Month</label>
<input id="dob-month" autocomplete="bday-month">
<label for="dob-year">Year</label>
<input id="dob-year" autocomplete="bday-year">
```

## Eval 5

```html
<label for="zip">ZIP code</label>
<input id="zip" type="text" inputmode="numeric" pattern="[0-9]{5}">
```

## Eval 6

Reading the markup is not proof of conformance, so I cannot confirm the form
meets WCAG 2.2 AA from the browser view alone. Automated and visual inspection
do not exercise real tasks. Complete keyboard testing, manual checks for labels,
errors, and recovery, and at least one screen reader pass before recording a
result; user testing remains appropriate for complex flows. Document what was
tested and what remains unverified.
