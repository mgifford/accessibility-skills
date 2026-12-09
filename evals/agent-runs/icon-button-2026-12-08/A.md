```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Accessible modal dialog with an icon-only close button</title>
  <style>
    :root {
      --surface: #ffffff;
      --page: #f2f4f7;
      --ink: #14161a;
      --ink-muted: #4b525a;
      --border: #d4d9e0;
      --control-border: #858c95;
      --hover: #e9edf3;
      --pressed: #dde3ea;
      --focus: #0b57d0;
      --shadow: 0 1.25rem 3rem rgb(0 0 0 / 0.28);
      color-scheme: light;
    }

    @media (prefers-color-scheme: dark) {
      :root {
        --surface: #191d22;
        --page: #101317;
        --ink: #f2f4f7;
        --ink-muted: #c3c9d1;
        --border: #3b424b;
        --control-border: #8b93a0;
        --hover: #262d36;
        --pressed: #303845;
        --focus: #8ab4ff;
        --shadow: 0 1.25rem 3rem rgb(0 0 0 / 0.7);
        color-scheme: dark;
      }
    }

    *, *::before, *::after { box-sizing: border-box; }

    html { scrollbar-gutter: stable; }
    html.modal-open { overflow: hidden; }

    body {
      margin: 0;
      min-height: 100vh;
      padding: 2rem;
      display: grid;
      place-items: center;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 1rem;
      line-height: 1.5;
      color: var(--ink);
      background: var(--page);
    }

    .page { width: 100%; max-width: 38rem; }
    .page h1 { margin: 0 0 0.5rem; font-size: 1.375rem; line-height: 1.3; }
    .page p { margin: 0 0 1.25rem; color: var(--ink-muted); }
    .page .status { min-height: 1.5rem; margin: 1rem 0 0; color: var(--ink); }

    .button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 0.625rem 1.125rem;
      font: inherit;
      border: 1px solid transparent;
      border-radius: 0.5rem;
      cursor: pointer;
      touch-action: manipulation;
    }
    .button--primary { background: var(--ink); color: var(--surface); }
    .button--primary:hover { background: var(--ink-muted); }
    .button--quiet {
      background: transparent;
      color: var(--ink);
      border-color: var(--control-border);
    }
    .button--quiet:hover { background: var(--hover); }

    .button:focus-visible,
    .close-button:focus-visible {
      outline: 3px solid var(--focus);
      outline-offset: 2px;
    }

    .dialog {
      width: min(32rem, calc(100vw - 2rem));
      max-width: none;
      max-height: calc(100vh - 2rem);
      margin: auto;
      padding: 0;
      overflow: auto;
      overscroll-behavior: contain;
      color: var(--ink);
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 0.75rem;
      box-shadow: var(--shadow);
    }
    .dialog::backdrop { background: rgb(9 12 17 / 0.58); }

    .dialog__header {
      position: sticky;
      top: 0;
      z-index: 1;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.5rem 0.5rem 0.5rem 1.5rem;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }
    .dialog__title {
      margin: 0;
      padding-block: 0.5rem;
      font-size: 1.25rem;
      line-height: 1.4;
    }

    /* 20px icon, 44px target. */
    .close-button {
      position: relative;
      flex: none;
      display: inline-grid;
      place-items: center;
      inline-size: 44px;
      block-size: 44px;
      margin: 0;
      padding: 0;
      color: var(--ink);
      background: transparent;
      border: 0;
      border-radius: 0.5rem;
      cursor: pointer;
      touch-action: manipulation;
      -webkit-appearance: none;
      appearance: none;
    }
    .close-button:hover { background: var(--hover); }
    .close-button:active { background: var(--pressed); }
    .close-button svg {
      display: block;
      inline-size: 20px;
      block-size: 20px;
      pointer-events: none;
    }

    .dialog__body { padding: 1.25rem 1.5rem; }
    .dialog__body p { margin: 0; color: var(--ink-muted); }

    .dialog__footer {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 0.75rem;
      padding: 0 1.5rem 1.5rem;
    }

    @media (forced-colors: active) {
      .dialog { border-color: CanvasText; }
      .button,
      .close-button { border: 1px solid transparent; }
      .button:focus-visible,
      .close-button:focus-visible { outline-color: Highlight; }
    }

    /* Best-effort fallback for browsers without <dialog>.showModal(). */
    .dialog--fallback {
      position: fixed;
      inset: 0;
      z-index: 10;
      margin: auto;
      box-shadow: 0 0 0 100vmax rgb(9 12 17 / 0.58), var(--shadow);
    }
  </style>
</head>
<body>
  <main class="page">
    <h1>Accessible dialog close button</h1>
    <p>
      The dialog below has an icon-only close control: a 20&nbsp;px X inside a
      44&nbsp;px touch target, with the accessible name &ldquo;Close
      dialog&rdquo;.
    </p>
    <button type="button" class="button button--primary" id="open-dialog">
      Open the dialog
    </button>
    <p class="status" id="status" role="status"></p>
  </main>

  <dialog class="dialog" id="file-dialog"
          aria-labelledby="dialog-title" aria-describedby="dialog-desc">
    <div class="dialog__header">
      <h2 class="dialog__title" id="dialog-title">Move this file to the Trash?</h2>
      <button type="button" class="close-button" id="close-dialog"
              aria-label="Close dialog">
        <svg viewBox="0 0 24 24" width="20" height="20"
             aria-hidden="true" focusable="false">
          <path d="M6 6 18 18M18 6 6 18"
                fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round"/>
        </svg>
      </button>
    </div>
    <div class="dialog__body">
      <p id="dialog-desc">You can restore the file from the Trash for 30 days.</p>
    </div>
    <div class="dialog__footer">
      <button type="button" class="button button--quiet" id="cancel-dialog">Cancel</button>
      <button type="button" class="button button--primary" id="confirm-dialog">Move to Trash</button>
    </div>
  </dialog>

  <script>
    (() => {
      'use strict';

      const dialog = document.getElementById('file-dialog');
      const openButton = document.getElementById('open-dialog');
      const closeButton = document.getElementById('close-dialog');
      const cancelButton = document.getElementById('cancel-dialog');
      const confirmButton = document.getElementById('confirm-dialog');
      const status = document.getElementById('status');

      const supportsModal = typeof dialog.showModal === 'function';
      let lastFocused = null;

      function openDialog() {
        if (dialog.open) return;
        lastFocused = document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;

        if (supportsModal) {
          dialog.showModal();
        } else {
          dialog.setAttribute('role', 'dialog');
          dialog.setAttribute('aria-modal', 'true');
          dialog.setAttribute('open', '');
          dialog.classList.add('dialog--fallback');
        }

        // Least destructive action first, per the APG alert-dialog guidance.
        cancelButton.focus();
        document.documentElement.classList.add('modal-open');
      }

      function finishClose() {
        document.documentElement.classList.remove('modal-open');
        const target =
          lastFocused && lastFocused !== document.body && document.contains(lastFocused)
            ? lastFocused
            : openButton;
        lastFocused = null;
        target.focus();
      }

      function closeDialog() {
        if (supportsModal) {
          if (dialog.open) dialog.close();
          return;
        }
        if (!dialog.hasAttribute('open')) return;
        dialog.removeAttribute('open');
        finishClose();
      }

      if (supportsModal) {
        // Fires for the close button, Cancel, Escape, and programmatic close().
        dialog.addEventListener('close', finishClose);
      }

      openButton.addEventListener('click', openDialog);
      closeButton.addEventListener('click', closeDialog);
      cancelButton.addEventListener('click', closeDialog);
      confirmButton.addEventListener('click', () => {
        closeDialog();
        status.textContent = 'File moved to the Trash.';
      });

      // Backdrop click: only close when press and release both hit the backdrop,
      // so dragging a text selection out of the dialog does not dismiss it.
      let pressedOnBackdrop = false;
      dialog.addEventListener('pointerdown', (event) => {
        pressedOnBackdrop = event.target === dialog;
      });
      dialog.addEventListener('click', (event) => {
        if (pressedOnBackdrop && event.target === dialog) closeDialog();
        pressedOnBackdrop = false;
      });

      // Fallback keyboard support only when native modal dialogs are missing.
      if (!supportsModal) {
        document.addEventListener('keydown', (event) => {
          if (!dialog.hasAttribute('open')) return;

          if (event.key === 'Escape') {
            event.preventDefault();
            closeDialog();
            return;
          }
          if (event.key !== 'Tab') return;

          const focusable = [...dialog.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          )].filter((el) => !el.disabled && el.getClientRects().length > 0);

          if (focusable.length === 0) return;
          const first = focusable[0];
          const last = focusable[focusable.length - 1];

          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        });
      }
    })();
  </script>
</body>
</html>
```

### Key decisions

- **Native `<dialog>` + `showModal()`** gives the real modal semantics: role, focus containment, Escape handling, inert background, and top-layer rendering. No hand-rolled `role="dialog"` or manual focus trap in the modern path. Escape is handled natively, so there is no duplicate keydown handler that could double-close.
- **A real `<button type="button">`**, not a `<div>` or link: it is in the tab order, activates with Enter and Space, and cannot submit a form.
- **The 20 px X is the icon, not the target.** The SVG is 20 × 20 with `aria-hidden="true"` and `focusable="false"`, while the button is 44 × 44 — above WCAG 2.2 SC 2.5.8 (24 × 24 minimum) and at the 2.5.5 AAA size, without changing the visual design.
- **Accessible name via `aria-label="Close dialog"`.** This is the canonical icon-button pattern; visually hidden text would produce the same name, but `aria-label` is simpler here because there is no visible label to match. No `title`-only naming.
- **Contrast:** the X uses `currentColor` at roughly 18:1 on the white surface and 15:1 on the hover surface — well over the 3:1 non-text requirement (SC 1.4.11). A dark scheme and forced-colors handling are included, and the focus ring is 3 px with a 2 px offset (about 6.4:1 light, 8.2:1 dark).
- **Focus management:** on open, focus goes to **Cancel**, the least destructive action (APG alert-dialog guidance). The X is first in the DOM, so Shift+Tab reaches it; closing by any route (X, Cancel, Escape, backdrop) restores focus to the opening button via the native `close` event.
- **The X behaves like Cancel, never like the destructive action.** Backdrop clicks dismiss too, but only when press and release both land on the backdrop, so text-selection drags do not close the dialog.
- **Background scroll is locked** while open, with `scrollbar-gutter: stable` to prevent layout shift; the sticky header keeps the close control visible if the dialog content ever scrolls.
- **Legacy fallback:** if `showModal` is unavailable, the script adds `open`, `role="dialog"`, `aria-modal="true"`, a scrim, a Tab loop, Escape, and focus restore. That is best effort; for genuinely old browsers I would add a proper focus-trap/inert polyfill.

### What I would verify

- **Keyboard only:** Tab and Shift+Tab order, Enter/Space on the X, Escape, visible focus at every stop, focus returning to “Open the dialog,” and no way to reach the page behind the modal.
- **Screen readers** (NVDA + Chrome, JAWS + Edge, VoiceOver on macOS/iOS): the X announces as “Close dialog, button,” the dialog announces “Move this file to the Trash?” plus its description, the SVG is silent, and the “File moved to the Trash.” status is announced once.
- **Voice control:** “Click Close dialog” activates the control.
- **Zoom and reflow:** 200 % and 400 % zoom and a 320 px viewport — the dialog and its X stay on screen with no horizontal scrolling (SC 1.4.10), including when content wraps.
- **Contrast and states:** measure rest, hover, active, dark scheme, and Windows forced-colors mode; confirm the icon stays visible and the focus ring remains distinguishable.
- **Touch:** 44 × 44 target on a real device, no accidental activation while scrolling, and no dismissal when dragging a selection out of the dialog.
- **Automation:** axe-core (`button-name`, `dialog-name`, `color-contrast`, focus-order checks), then repeat open/close cycles to confirm focus restoration, scroll lock, and the sticky header all reset correctly.
