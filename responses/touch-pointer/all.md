# Touch Pointer Responses

## Eval 1

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

## Eval 2

```html
<button aria-label="Zoom in">Zoom in</button>
<button aria-label="Zoom out">Zoom out</button>
```

## Eval 3

```html
<button type="button">Move</button>
<button type="button">up</button>
<button type="button">down</button>
```

## Eval 4

```css
.icon-button {
  display: inline-grid;
  place-items: center;
  min-inline-size: max(44px, 2.75rem);
  min-block-size: max(44px, 2.75rem);
}
.icon-button svg {
  inline-size: 20px;
  block-size: 20px;
}
```

Keep the visible icon small and grow the hit area. 2.5.8 sets the AA minimum at
24 by 24 CSS pixels, with defined exceptions; 44 by 44 is the enhanced 2.5.5
target and is practical for this control. Measure the rendered box, and do not
force inline links into 44px boxes.

## Eval 5

```js
button.addEventListener('click', handleClick);
button.addEventListener('mouseup', handleClick);
button.addEventListener('touchend', handleClick);
```
