# Keyboard Responses

## Eval 1

```html
<button type="button">Save</button>
<a href="/help">Help</a>
```

## Eval 2

```html
<div tabindex="0">Press Enter or Space</div>
```

## Eval 3

```css
.menu-button:focus-visible {
  outline: 2px solid currentColor;
}
```

## Eval 4

```html
<dialog open>
  <button type="button">Close</button>
</dialog>
<p>Press Escape to close and return focus.</p>
```

## Eval 5

```html
<div tabindex="0">Item</div>
<div tabindex="-1" aria-label="Current item">Current</div>
<div>Use Arrow keys</div>
```

## Eval 6

Use native HTML elements first: a real `<button>` or `<a>` already provides focus,
keyboard activation, role, and state. Do not add tabindex to static content; it is
not a substitute for keyboard operability and creates focus stops with no
behavior. Remove the blanket tabindex and click handlers from divs, and rebuild
each interaction on the semantic element that matches it. Add ARIA only where the
native element cannot express the required state.
