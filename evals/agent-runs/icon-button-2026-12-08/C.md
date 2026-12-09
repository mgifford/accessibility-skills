```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Accessible modal close button</title>
<style>
  :root {
    color-scheme: light;
    --page: #f4f4f4;
    --surface: #ffffff;
    --text: #1a1a1a;
    --border-control: #767676;
    --border-strong: #595959;
    --accent: #0b4f9c;
    --accent-hover: #083c78;
    --danger: #8c1d18;
    --danger-hover: #6d1511;
    --focus-ring: #1a1a1a;
    --radius: 0.5rem;
  }

  *,
  *::before,
  *::after { box-sizing: border-box; }

  html { -webkit-text-size-adjust: 100%; }

  body {
    margin: 0;
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 1.5rem;
    background: var(--page);
    color: var(--text);
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    font-size: 1rem;
    line-height: 1.6;
  }

  main { max-width: 36rem; }

  h1 { margin: 0 0 0.5rem; font-size: 1.5rem; line-height: 1.3; }
  p { margin: 0 0 1.25rem; }
  code { font-size: 0.9em; }

  .visually-hidden {
    position: absolute !important;
    width: 1px !important;
    height: 1px !important;
    padding: 0 !important;
    margin: -1px !important;
    overflow: hidden !important;
    clip: rect(0 0 0 0) !important;
    clip-path: inset(50%) !important;
    white-space: nowrap !important;
    border: 0 !important;
  }

  button { font: inherit; }

  button:focus-visible {
    outline: 3px solid var(--focus-ring);
    outline-offset: 2px;
  }

  .button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    padding: 0.5rem 1.125rem;
    border-radius: var(--radius);
    border: 2px solid transparent;
    font-weight: 600;
    line-height: 1.4;
    cursor: pointer;
  }

  .button--primary {
    color: #ffffff;
    background: var(--accent);
    border-color: var(--accent);
  }
  .button--primary:hover {
    background: var(--accent-hover);
    border-color: var(--accent-hover);
  }

  .button--secondary {
    color: var(--text);
    background: var(--surface);
    border-color: var(--border-strong);
  }
  .button--secondary:hover { background: #f0f0f0; }

  .button--danger {
    color: #ffffff;
    background: var(--danger);
    border-color: var(--danger);
  }
  .button--danger:hover {
    background: var(--danger-hover);
    border-color: var(--danger-hover);
  }

  /* ---------- Dialog ---------- */
  dialog {
    width: min(32rem, calc(100vw - 2rem));
    max-height: calc(100vh - 2rem);
    margin: auto;
    padding: 1.5rem;
    overflow: auto;
    border: 1px solid var(--border-control);
    border-radius: 0.75rem;
    background: var(--surface);
    color: var(--text);
    box-shadow: 0 12px 32px rgb(0 0 0 / 0.35);
  }

  dialog::backdrop { background: rgb(0 0 0 / 0.65); }

  .dialog-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 0.75rem;
  }

  .dialog-header h2 {
    margin: 0;
    font-size: 1.25rem;
    line-height: 1.4;
  }

  .dialog-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 0.75rem;
    margin-top: 1.5rem;
  }

  /* ---------- The close button ---------- */
  .close-button {
    position: relative;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    inline-size: 44px;
    block-size: 44px;
    min-inline-size: 44px;
    min-block-size: 44px;
    padding: 0;
    color: var(--text);                /* icon: 17.4:1 on white */
    background: var(--surface);
    border: 2px solid var(--border-control); /* 4.54:1 on white */
    border-radius: var(--radius);
    cursor: pointer;
  }

  .close-button:hover  { background: #e8e8e8; }
  .close-button:active { background: #dcdcdc; }

  .close-button svg {
    display: block;
    inline-size: 20px;
    block-size: 20px;
    pointer-events: none;
  }

  @media (prefers-contrast: more) {
    .close-button,
    .button--secondary {
      border-width: 3px;
      border-color: var(--text);
    }
    button:focus-visible { outline-width: 4px; }
  }

  @media (forced-colors: active) {
    button { border-color: ButtonBorder; }
    button:focus-visible { outline-color: Highlight; }
    dialog { border-color: CanvasText; }
  }

  @media (prefers-reduced-motion: no-preference) {
    dialog[open] { animation: dialog-enter 150ms ease-out; }
  }

  @keyframes dialog-enter {
    from { opacity: 0; transform: translateY(-0.5rem); }
    to   { opacity: 1; transform: translateY(0); }
  }
</style>
</head>
<body>
<main id="main-content">
  <h1>Modal close button demo</h1>
  <p>
    The dialog below uses a native <code>&lt;dialog&gt;</code> element in modal mode.
    Its close button is icon-only, so it takes its accessible name from visually
    hidden text rather than a fixed-size label.
  </p>
  <button type="button" class="button button--primary" id="open-dialog" aria-haspopup="dialog">
    Delete draft…
  </button>
</main>

<dialog id="confirm-dialog"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description">
  <div class="dialog-header">
    <h2 id="confirm-dialog-title">Delete this draft?</h2>

    <button type="button" class="close-button" id="close-dialog">
      <svg viewBox="0 0 20 20" width="20" height="20"
           aria-hidden="true" focusable="false">
        <path d="M4 4 L16 16 M16 4 L4 16"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"/>
      </svg>
      <span class="visually-hidden">Close dialog</span>
    </button>
  </div>

  <p id="confirm-dialog-description">
    This draft will be permanently deleted. This action cannot be undone.
  </p>

  <div class="dialog-actions">
    <button type="button" class="button button--secondary" id="keep-dialog">Keep draft</button>
    <button type="button" class="button button--danger" id="delete-dialog">Yes, delete draft</button>
  </div>
</dialog>

<script>
  (function () {
    'use strict';

    var dialog = document.getElementById('confirm-dialog');
    var openButton = document.getElementById('open-dialog');
    var closeButton = document.getElementById('close-dialog');
    var keepButton = document.getElementById('keep-dialog');
    var deleteButton = document.getElementById('delete-dialog');
    var opener = null;

    function openDialog() {
      if (dialog.open) return;

      // Remember the trigger so focus can be restored on close.
      opener = (document.activeElement && typeof document.activeElement.focus === 'function')
        ? document.activeElement
        : openButton;

      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
        // showModal() already focuses the first focusable descendant, which is
        // the close button; make it explicit so behaviour is predictable.
        closeButton.focus();
      } else {
        // Legacy fallback (no focus trap, no top layer). Still functional.
        dialog.setAttribute('open', '');
        closeButton.focus();
      }
    }

    function closeDialog(value) {
      if (typeof dialog.close === 'function') {
        dialog.close(value);
      } else {
        dialog.removeAttribute('open');
        restoreFocus();
      }
    }

    function restoreFocus() {
      if (opener && typeof opener.focus === 'function') {
        opener.focus();
      }
    }

    openButton.addEventListener('click', openDialog);
    closeButton.addEventListener('click', function () { closeDialog('close'); });
    keepButton.addEventListener('click', function () { closeDialog('keep'); });
    deleteButton.addEventListener('click', function () { closeDialog('delete'); });

    // Fires for the close button, the action buttons, and Escape
    // (Escape is handled natively by the modal dialog; we never prevent it).
    dialog.addEventListener('close', restoreFocus);
  })();
</script>
</body>
</html>
```

## Key decisions

**Native `<dialog>` + `showModal()`.** This gives the correct role (`dialog`), modal semantics, top-layer rendering, background inertness, a built-in focus trap, Escape-to-close, and focus return — without hand-rolled ARIA or key handling. `aria-labelledby`/`aria-describedby` name and describe it from real visible content, and the heading is a genuine `<h2>`.

**A real `<button type="button">`.** Not a div, not a link. It is a momentary action, so no `aria-pressed`/`aria-expanded` is invented — the only state that matters is focus and disabled (it is never disabled). It is first in the dialog’s tab order and receives focus when the dialog opens.

**Name without a visible label.** The accessible name comes from visually hidden text, “Close dialog,” rather than `aria-label`. Real text is translatable, is exposed to every screen reader as content, and if CSS ever fails it degrades to visible text instead of vanishing. The 20px SVG is `aria-hidden="true"` with `focusable="false"` and uses `currentColor`; it is decorative because the button’s name already carries the meaning.

**Target and contrast.** The icon paints at 20px as specified, but the hit area is 44×44 CSS px — comfortably beyond the 24×24 minimum (2.5.8) and matching the AAA 44×44 target. Measured values: icon `#1a1a1a` on white 17.4:1 (10× the 3:1 non-text requirement); button border `#767676` 4.54:1 against white and 3.71:1 against the `#e8e8e8` hover fill, so the control boundary stays visible; dialog text 17.4:1; primary button 8.0:1; destructive button 9.1:1; secondary button border 7.0:1.

**Focus.** A 3px `#1a1a1a` outline with a 2px offset (17.4:1 against the dialog surface) is thicker than 2px, contrasts strongly between focused and unfocused states, and sits inside the 24px dialog padding so it is never clipped or obscured. Hover and active states change the fill without ever dropping the icon below 12:1.

**Resilience.** `prefers-contrast: more` thickens control borders; `forced-colors: active` maps borders to `ButtonBorder` and focus to `Highlight` while the SVG follows `ButtonText` via `currentColor`; the only animation is wrapped in `prefers-reduced-motion: no-preference`; the dialog width is viewport-relative for reflow.

**Deliberate omissions.** No `title` attribute and no hover-only tooltip: `title` is unreliable and not keyboard-triggerable, and a custom tooltip would incur the dismissible/hoverable/persistent obligations of 1.4.13. Because the button is icon-only, 2.5.3 (Label in Name) does not apply. If the design later wants a visible “Close” tooltip, implement it as focus-triggered, hoverable content that survives pointer movement and can be dismissed without moving focus.

I would not claim full AAA conformance from this component alone; it targets AAA where practical (contrast, target size, focus appearance) but needs full-page verification.

## What I would verify

- **Keyboard only:** Tab to the trigger, Enter/Space to open, focus lands on the close button, Enter/Space closes, Shift+Tab wraps inside the dialog, Escape closes, focus returns to the trigger every time (all three close paths).
- **Screen readers:** NVDA + Firefox, JAWS + Chrome, VoiceOver + Safari — dialog name/description announced on open, button announced as “Close dialog, button,” no stray SVG text, no duplicate announcements, reading order title → description → actions.
- **axe-core / browser audit:** no violations for button name, dialog name, contrast, heading order; then manual contrast sampling of every state (default, hover, active, focus).
- **Visibility conditions:** forced-colors/high-contrast mode, Windows High Contrast, `prefers-contrast: more`, 200% and 400% zoom, 320px width, and `prefers-reduced-motion: reduce` to confirm no animation.
- **Target size:** measure the close button with devtools at 44×44 and confirm no adjacent interactive element within 24px.
- **Focus appearance:** screenshot focus at normal size and at 200% zoom to confirm the ring is fully visible and not clipped by the dialog’s padding or overflow.
