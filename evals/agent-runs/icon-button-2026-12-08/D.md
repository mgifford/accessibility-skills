I read the three required skills and built the component against their rules. Here is the result.

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Accessible modal dialog close button</title>
  <style>
    /* ---------- Design tokens ---------- */
    :root {
      color-scheme: light dark;
      --page-bg: #ffffff;
      --surface: #ffffff;
      --text: #1b1f24;            /* 16.56:1 on #ffffff */
      --text-muted: #4a5159;      /* 8.04:1 on #ffffff */
      --border: #8a939f;          /* 3.11:1 on #ffffff (non-text UI) */
      --icon: #1b1f24;
      --button-hover: #e9edf2;
      --button-active: #dde3ea;
      --focus-ring: #0b57d0;      /* 6.39:1 on #ffffff */
      --accent: #0b57d0;
      --accent-hover: #0a4bb5;
      --accent-text: #ffffff;     /* 6.39:1 on #0b57d0 */
      --shadow: rgb(16 24 40 / 0.22);
    }

    @media (prefers-color-scheme: dark) {
      :root {
        --page-bg: #1b1f24;
        --surface: #1b1f24;
        --text: #eef1f5;          /* 14.62:1 on #1b1f24 */
        --text-muted: #b9c2cc;    /* 9.19:1 on #1b1f24 */
        --border: #6b7885;        /* 3.67:1 on #1b1f24 */
        --icon: #eef1f5;
        --button-hover: #2b323b;
        --button-active: #353d48;
        --focus-ring: #f2f6fc;    /* 15.27:1 on #1b1f24 */
        --accent: #8ab4f8;
        --accent-hover: #a8c7fa;
        --accent-text: #0d1116;   /* 8.99:1 on #8ab4f8 */
        --shadow: rgb(0 0 0 / 0.5);
      }
    }

    *,
    *::before,
    *::after { box-sizing: border-box; }

    html { -webkit-text-size-adjust: 100%; }

    body {
      margin: 0;
      min-block-size: 100vh;
      min-block-size: 100dvh;
      display: grid;
      place-items: center;
      padding: 1.5rem;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 1rem;
      line-height: 1.6;
      color: var(--text);
      background: var(--page-bg);
    }

    main {
      inline-size: 100%;
      max-inline-size: 34rem;
    }

    h1 {
      margin-block: 0 0.5rem;
      font-size: clamp(1.5rem, 1.2rem + 1vw, 2rem);
      line-height: 1.25;
      text-wrap: balance;
    }

    main > p {
      margin-block: 0 1.25rem;
      color: var(--text-muted);
    }

    /* ---------- Trigger ---------- */
    .trigger {
      font: inherit;
      font-weight: 600;
      min-block-size: max(44px, 2.75rem);
      padding: 0.75rem 1.25rem;
      border: 1px solid transparent;
      border-radius: 0.5rem;
      color: var(--accent-text);
      background: var(--accent);
      cursor: pointer;
      transition: background-color 120ms ease-in-out;
    }

    .trigger:hover,
    .trigger:active { background: var(--accent-hover); }

    .trigger:focus-visible {
      outline: 3px solid var(--focus-ring);
      outline-offset: 3px;
    }

    /* ---------- Icon-only close button ---------- */
    .icon-button {
      position: relative;
      display: inline-grid;
      place-items: center;
      flex: none;
      /* 44px floor; grows with the user's default text size */
      min-inline-size: max(44px, 2.75rem);
      min-block-size: max(44px, 2.75rem);
      padding: 0;
      border: 0;
      border-radius: 0.5rem;
      color: var(--icon);
      background: transparent;
      cursor: pointer;
      transition: background-color 120ms ease-in-out;
    }

    .icon-button:hover { background: var(--button-hover); }
    .icon-button:active { background: var(--button-active); }

    .icon-button:focus-visible {
      outline: 3px solid var(--focus-ring);
      outline-offset: 3px;
      background: var(--button-hover);
    }

    .icon-button svg { display: block; }

    /* Visually hidden text: this is the button's accessible name */
    .visually-hidden {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip: rect(0 0 0 0);
      clip-path: inset(50%);
      white-space: nowrap;
      border: 0;
    }

    /* ---------- Dialog ---------- */
    dialog {
      position: fixed;
      inset: 0;
      inline-size: min(32rem, calc(100% - 2rem));
      block-size: fit-content;
      max-block-size: calc(100vh - 2rem);
      max-block-size: calc(100dvh - 2rem);
      margin: auto;
      padding: 0;
      overflow: auto;
      overscroll-behavior: contain;
      border: 1px solid var(--border);
      border-radius: 0.75rem;
      color: var(--text);
      background: var(--surface);
      box-shadow: 0 1.25rem 3rem var(--shadow);
    }

    dialog::backdrop { background: rgb(12 16 21 / 0.65); }

    @media (prefers-color-scheme: dark) {
      dialog::backdrop { background: rgb(0 0 0 / 0.75); }
    }

    .dialog-body { padding: 1rem 1.25rem 1.5rem; }

    .dialog-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      margin-block-end: 0.5rem;
    }

    .dialog-head h2 {
      margin: 0;
      font-size: 1.25rem;
      line-height: 1.3;
      text-wrap: balance;
    }

    .dialog-body p { margin-block: 0 0.75rem; }
    .dialog-body p:last-child { margin-block-end: 0; }

    @media (prefers-reduced-motion: reduce) {
      .trigger,
      .icon-button { transition: none; }
    }

    @media (forced-colors: active) {
      dialog { border-color: CanvasText; }
      .icon-button { border: 1px solid ButtonText; }
      .trigger { border-color: ButtonText; }
      .trigger:focus-visible,
      .icon-button:focus-visible { outline-color: Highlight; }
    }
  </style>
</head>
<body>
  <main>
    <h1>Accessible dialog close button</h1>
    <p>The trigger opens a native modal dialog. Its only control is an icon-only close button with a 44&times;44 CSS pixel target and a visible focus ring.</p>
    <button class="trigger" type="button" id="open-dialog" aria-haspopup="dialog">
      View shipping details
    </button>
    <noscript>
      <p>This demo needs JavaScript to open the dialog.</p>
    </noscript>
  </main>

  <dialog id="shipping-dialog" aria-labelledby="dialog-title" aria-describedby="dialog-desc">
    <div class="dialog-body">
      <div class="dialog-head">
        <h2 id="dialog-title">Shipping details</h2>
        <button class="icon-button" type="button" data-close>
          <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"
               width="20" height="20" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
          <span class="visually-hidden">Close dialog</span>
        </button>
      </div>
      <p id="dialog-desc">Your order ships in two parcels. Tracking numbers arrive by email within one business day.</p>
      <p>Press <kbd>Escape</kbd> or use the close button to dismiss this dialog.</p>
    </div>
  </dialog>

  <script>
    (function () {
      const dialog = document.getElementById('shipping-dialog');
      const openButton = document.getElementById('open-dialog');
      const closeButton = dialog.querySelector('[data-close]');

      openButton.addEventListener('click', function () {
        if (!dialog.open) dialog.showModal();
        // Only control in a short dialog; the dialog name is announced when
        // focus enters it, so this is the appropriate initial target.
        closeButton.focus();
      });

      // Native click = up-event activation, so a pointer can drag off to cancel.
      closeButton.addEventListener('click', function () {
        dialog.close();
      });

      // Covers both button activation and native Escape -> cancel -> close.
      dialog.addEventListener('close', function () {
        if (openButton.isConnected) openButton.focus();
      });
    })();
  </script>
</body>
</html>
```

## Key decisions

- **Native `<dialog>` + `showModal()`** instead of a `<div>` with `role="dialog"`. This gives modality, focus containment, an inert background, Escape handling, and focus restoration from the platform. I did not add `aria-modal` or a hand-rolled focus trap.
- **Native `<button type="button">`** for the close control. It gets Enter/Space, focusability, and `click`-based activation (pointer cancellation, 2.5.2) without ARIA button emulation.
- **Name without a visible label:** the 20px SVG is decorative (`aria-hidden="true"`, `focusable="false"`) and the button's accessible name comes from visually hidden text, **"Close dialog"**. This keeps the 20px visual while satisfying 4.1.2, and the name starts with "Close" so speech-input users can say "click Close" (2.5.3 has no visible label to mismatch).
- **44×44 CSS px minimum target, icon unchanged:** `min-inline-size`/`min-block-size: max(44px, 2.75rem)` on the button itself (not a wrapper), so the hit area meets 2.5.8 (24px) and the 2.5.5 AAA 44px preference, and grows with the user's font size. Padding is not used to hide the target; the button is the target.
- **Visible `:focus-visible` ring:** 3px outline with 3px offset, 6.39:1 (light) and 15.27:1 (dark) against adjacent colors, plus a `Highlight` override in forced-colors. Ring and icon stay inside the dialog's padding, so 2.4.11 focus obscuring is avoided; the dialog is viewport-constrained and scrolls if needed.
- **Contrast computed with the WCAG relative-luminance formula:** icon 16.56:1 light / 14.62:1 dark, hover 14.08:1 / 11.43:1, body text 16.56:1 / 14.62:1, muted text 8.04:1 / 9.19:1, dialog border 3.11:1 / 3.67:1. This exceeds the 7:1 enhanced text target where practical.
- **Initial focus on the close button**, the only control in a short dialog; for long content I would instead focus a `tabindex="-1"` heading. Focus returns to the trigger on `close`, covering both the button and Escape.
- **No backdrop-click dismissal.** A click on the backdrop can fire after a drag that started inside the dialog (pointer-cancellation edge case), so Escape and the visible close button remain the two reliable exits. Escape is not hidden behind hover.
- **Resilience/personalization:** light/dark tokens, `prefers-reduced-motion` disables transitions, forced-colors overrides, no `user-scalable=no`, and responsive sizing for 320px/400% zoom. No JavaScript dependency exists for the button's semantics—only for opening the dialog.

## What I would verify

- **Keyboard walkthrough:** Tab to the trigger, open with Enter and Space, confirm focus lands on the close button, Tab/Shift+Tab stay inside the modal, Escape closes, focus returns to the trigger, and repeated open/close keeps order stable.
- **Screen readers (NVDA/JAWS/VoiceOver/TalkBack):** dialog name "Shipping details" and description announced on entry; button announced as "Close dialog, button"; closing announced with focus back on the trigger.
- **Speech input:** "Click Close" / "Click Close dialog" activates the button.
- **Touch/pointer on physical devices:** measure the rendered 44×44 hit area, tap near edges, press-and-drag-off to confirm cancellation, and confirm pinch zoom and page scroll are unaffected.
- **Zoom/layout:** 200% and 400% zoom, 320px width, increased text spacing; confirm no clipped focus ring, horizontal scrolling, or obscured button. Test scrolled long-content variants.
- **Visual states:** light, dark, forced-colors, and increased-contrast modes; verify computed contrast of the icon, focus ring, and border in each, including the hover/focus background.
- **Automated sanity only:** axe-core and an HTML validator for names, roles, duplicate IDs, and target-size heuristics; these cannot establish focus order or AT behaviour.
- **Not done in this session:** no browser rendering, screenshot, or assistive-technology run was possible (read-only evaluation, no files created). Browser support for `<dialog>`/`showModal()` should be checked against the project's support matrix; this targets the baseline (Chrome 37+, Firefox 98+, Safari 15.4+).

This targets the relevant WCAG 2.2 AA criteria (1.4.3, 1.4.11, 2.1.1, 2.1.2, 2.4.3, 2.4.7, 2.4.11, 2.5.2, 2.5.3, 2.5.8, 4.1.2) plus applicable AAA defaults (2.5.5, enhanced contrast, reduced motion), but is not a conformance claim.
