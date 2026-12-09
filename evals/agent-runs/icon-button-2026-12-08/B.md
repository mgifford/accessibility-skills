```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Modal dialog with an accessible close button</title>
  <style>
    /* ---------- Design tokens, with measured contrast vs. their background ---------- */
    :root {
      --page: #eef1f5;
      --surface: #ffffff;
      --surface-subtle: #f1f3f5;
      --surface-subtle-hover: #e3e7eb;
      --surface-subtle-active: #d7dce2;
      --ink: #16181d;           /* 17.8:1 on #ffffff */
      --ink-muted: #4a4f59;     /*  8.2:1 on #ffffff */
      --line: #6b7280;          /*  4.8:1 on #ffffff */
      --focus: #0b57d0;         /*  6.4:1 on #ffffff, 5.6:1 on --page */
      --accent: #0b57d0;
      --on-accent: #ffffff;     /*  6.4:1 on --accent */
      --radius: 12px;
    }

    @media (prefers-color-scheme: dark) {
      :root {
        --page: #12151b;
        --surface: #1b1f27;
        --surface-subtle: #262b34;
        --surface-subtle-hover: #313845;
        --surface-subtle-active: #3b4351;
        --ink: #f2f4f8;          /* 14.9:1 on --surface */
        --ink-muted: #c3c9d4;    /*  9.9:1 on --surface */
        --line: #9aa3af;         /*  7.2:1 on --surface */
        --focus: #8ab4ff;        /*  7.9:1 on --surface, 9.6:1 on --page */
        --accent: #8ab4ff;
        --on-accent: #10131a;    /*  8.9:1 on --accent */
      }
    }

    *, *::before, *::after { box-sizing: border-box; }

    html {
      scrollbar-gutter: stable;
      -webkit-text-size-adjust: 100%;
    }
    html.has-modal { overflow: hidden; }

    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 1.5rem;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 1rem;
      line-height: 1.55;
      color: var(--ink);
      background: var(--page);
    }

    button { font: inherit; color: inherit; }

    /* ---------- Buttons ---------- */
    .button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-block-size: 44px;
      padding: 0.625rem 1.125rem;
      border: 2px solid transparent;
      border-radius: 10px;
      font-weight: 600;
      text-align: center;
      cursor: pointer;
      transition: background-color 120ms ease-in-out;
    }
    .button--primary {
      background: var(--accent);
      color: var(--on-accent);
    }
    .button--primary:hover { filter: brightness(0.92); }
    .button--secondary {
      background: transparent;
      border-color: var(--line);
      color: var(--ink);
    }
    .button--secondary:hover { background: var(--surface-subtle); }

    /* ---------- Focus: keyboard-only ring, 3px @ 6.4:1, never clipped ---------- */
    .button:focus-visible,
    .dialog__close:focus-visible {
      outline: 3px solid var(--focus);
      outline-offset: 2px;
    }
    /* Browsers without :focus-visible still get an indicator */
    @supports not selector(:focus-visible) {
      .button:focus,
      .dialog__close:focus {
        outline: 3px solid var(--focus);
        outline-offset: 2px;
      }
    }

    /* ---------- Demo page ---------- */
    .page { max-inline-size: 40rem; }
    .page h1 {
      margin: 0 0 0.5rem;
      font-size: clamp(1.4rem, 1rem + 1.6vw, 1.9rem);
      line-height: 1.25;
    }
    .page p {
      margin: 0 0 1.5rem;
      color: var(--ink-muted);
    }
    .page code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.95em;
      color: var(--ink);
    }

    /* ---------- Dialog ---------- */
    .dialog {
      inline-size: min(92vw, 30rem);
      max-block-size: min(85vh, 44rem);
      padding: 0;
      overflow: auto;
      overscroll-behavior: contain;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      color: var(--ink);
      box-shadow: 0 24px 48px rgb(0 0 0 / 0.28);
    }
    .dialog::backdrop { background: rgb(10 12 16 / 0.6); }

    .dialog__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 1rem 1rem 0.25rem 1.5rem;
    }
    .dialog__title {
      margin: 0;
      font-size: 1.375rem;
      line-height: 1.3;
    }
    .dialog__body {
      margin: 0;
      padding: 0.5rem 1.5rem 1rem;
      color: var(--ink-muted);
    }
    .dialog__actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 0.75rem;
      margin: 0;
      padding: 0 1.5rem 1.5rem;
    }

    /* ---------- The close button ----------
       20px icon by design, but the interactive target is 44x44 CSS px
       (WCAG 2.5.8 asks for 24x24; 44x44 matches platform touch guidance). */
    .dialog__close {
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      inline-size: 44px;
      block-size: 44px;
      padding: 0;
      border: 1px solid transparent;
      border-radius: 50%;
      background: var(--surface-subtle);
      color: var(--ink);              /* icon ~16:1 on --surface-subtle */
      cursor: pointer;
      transition: background-color 120ms ease-in-out;
      -webkit-tap-highlight-color: transparent;
    }
    .dialog__close:hover  { background: var(--surface-subtle-hover); }
    .dialog__close:active { background: var(--surface-subtle-active); }
    .dialog__close svg {
      display: block;
      inline-size: 20px;              /* the 20px design size */
      block-size: 20px;
      pointer-events: none;
    }

    @media (prefers-reduced-motion: reduce) {
      .button, .dialog__close { transition: none; }
    }

    /* ---------- Forced colors / high contrast ---------- */
    @media (prefers-contrast: more) {
      .dialog { border-width: 2px; }
      .dialog__close { border-color: var(--ink); }
    }
    @media (forced-colors: active) {
      .dialog { border-color: CanvasText; }
      .button { border-color: ButtonBorder; }
      .dialog__close {
        border-color: ButtonBorder;
        background: ButtonFace;
        color: ButtonText;            /* SVG uses currentColor */
      }
      .dialog__close:focus-visible { outline-color: Highlight; }
    }
  </style>
</head>
<body>
  <main class="page">
    <h1>Modal dialog with an accessible close button</h1>
    <p>
      The close control renders a 20&nbsp;px X with no visible text, so its accessible
      name comes from <code>aria-label="Close"</code> and the SVG is hidden from the
      accessibility tree.
    </p>
    <button type="button" class="button button--primary" id="open-dialog" aria-haspopup="dialog">
      Open dialog
    </button>
  </main>

  <dialog class="dialog" id="demo-dialog"
          aria-labelledby="dialog-title" aria-describedby="dialog-desc">
    <div class="dialog__head">
      <h2 class="dialog__title" id="dialog-title">Discard unsaved changes?</h2>

      <!-- Real <button>: focusable, Enter/Space native, role=button, disabled state free. -->
      <button type="button" class="dialog__close" aria-label="Close">
        <svg width="20" height="20" viewBox="0 0 20 20"
             aria-hidden="true" focusable="false">
          <path d="M4 4L16 16M16 4L4 16"
                fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
    </div>

    <p class="dialog__body" id="dialog-desc">
      Your changes have not been saved. If you discard them, you cannot get them back.
    </p>

    <div class="dialog__actions">
      <button type="button" class="button button--secondary" data-close>Discard changes</button>
      <button type="button" class="button button--primary" data-close>Keep editing</button>
    </div>
  </dialog>

  <script>
    (function () {
      'use strict';

      var dialog      = document.getElementById('demo-dialog');
      var openButton  = document.getElementById('open-dialog');
      var closeButton = dialog.querySelector('.dialog__close');
      var root        = document.documentElement;
      var hasModal    = typeof dialog.showModal === 'function';
      var opener      = null;

      function openDialog() {
        if (dialog.open) return;
        opener = openButton;            // deterministic focus-return target

        if (hasModal) {
          dialog.showModal();           // top layer + focus trap + Esc + inert page
        } else {
          dialog.setAttribute('open', ''); // last-resort fallback for legacy engines
        }

        root.classList.add('has-modal');
        closeButton.focus();            // first control in DOM order
      }

      function handleClosed() {
        root.classList.remove('has-modal');
        if (opener) {
          opener.focus();               // SC 2.4.3: return focus to where it left
          opener = null;
        }
      }

      function closeDialog() {
        if (!dialog.open) return;
        if (typeof dialog.close === 'function') {
          dialog.close();               // fires 'close' -> handleClosed()
        } else {
          dialog.removeAttribute('open');
          handleClosed();
        }
      }

      openButton.addEventListener('click', openDialog);
      closeButton.addEventListener('click', closeDialog);

      Array.prototype.forEach.call(
        dialog.querySelectorAll('[data-close]'),
        function (button) { button.addEventListener('click', closeDialog); }
      );

      // Backdrop click: the dialog element itself is only hit outside its content box.
      dialog.addEventListener('click', function (event) {
        if (event.target === dialog) closeDialog();
      });

      dialog.addEventListener('close', handleClosed);

      // Escape is native for showModal(); this covers only the fallback path.
      dialog.addEventListener('keydown', function (event) {
        if (!hasModal && event.key === 'Escape') closeDialog();
      });
    }());
  </script>
</body>
</html>
```

**Key decisions**

- **Native `<dialog>` + `showModal()`** instead of a hand-rolled ARIA modal. The browser supplies the dialog role, the accessible name/description (`aria-labelledby`/`aria-describedby`), the focus trap, the inert background, Escape-to-close, and restoration of focus to the trigger. Less ARIA engineering, fewer failure modes (SC 4.1.2, 2.1.2, 2.4.3).
- **A real `<button type="button">`** — no `role="button"`, no `<div>` with a click handler. Enter/Space activation, focusability, and the button role come for free.
- **Name without visible text:** `aria-label="Close"` on the button, and `aria-hidden="true" focusable="false"` on the inline SVG. The icon is presentational; the *button* carries the name, so screen readers announce "Close, button" and no duplicate name is read. No `title` attribute, which would compete for the accessible name and only appear on hover.
- **20 px icon, 44 × 44 px target:** the SVG is fixed at 20 × 20 inside a 44 × 44 button, exceeding the 24 × 24 minimum of SC 2.5.8 and matching touch-target guidance — the design size is preserved without shrinking the hit area.
- **Contrast:** icon `#16181d` on `#f1f3f5` ≈ 16:1 (SC 1.4.11 needs 3:1); text ≥ 8.2:1 (SC 1.4.3 needs 4.5:1); focus ring `#0b57d0` ≈ 6.4:1 against both white and the page background, 3 px thick with a 2 px offset so it is clearly visible and not clipped. Dark-mode tokens are separately checked (14.9:1 text, 7.9:1 ring).
- **Keyboard:** open → focus lands on the close button (first control in DOM order, matching visual top-right position); Tab/Shift+Tab cycle inside the modal; Escape closes natively; focus returns to "Open dialog" via the `close` handler regardless of how it was dismissed.
- **State/robustness:** backdrop click is a pointer convenience only — every action also has a button. `forced-colors` overrides map the icon to `ButtonText` (the SVG uses `currentColor`, so it follows), `prefers-contrast: more` thickens borders, and `prefers-reduced-motion` removes transitions.

**What I would verify**

1. Keyboard-only pass: open with Enter, confirm the ring is visible on the close button, Tab/Shift+Tab never escape the dialog, Escape closes, focus lands back on the trigger.
2. Screen reader (NVDA + Firefox, VoiceOver + Safari): dialog name/description announced on entry, then "Close, button"; the SVG is not read as an unlabeled graphic.
3. Zoom to 200 % and 400 % (SC 1.4.10): the X stays 20 px, the 44 px target does not collapse, and the dialog reflows without horizontal scroll.
4. Measure the actual clickable box in devtools — confirm 44 × 44 CSS px, and that the focus ring is not clipped by the dialog's `overflow: auto`.
5. Toggle OS high-contrast/forced-colors and dark mode; confirm the X remains visible and the focus ring survives (some forced-colors engines drop `outline` unless the color is a system keyword).
6. Axe-core run: no `button-name`, `aria-hidden-focus`, `color-contrast`, or `dialog-name` violations.
7. Contrast spot-check in both themes with a picker against the rendered pixels, not just the token values.
