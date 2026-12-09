## 1. Complete document

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Modal dialog with an icon-only close button</title>
<style>
  :root {
    color-scheme: light dark;
    --page-bg: #ffffff;
    --surface: #ffffff;
    --text: #1a1a1a;
    --text-muted: #4a4a4a;
    --hover-surface: #ececf0;
    --border: #767676;
    --accent: #0b57d0;
    --accent-text: #ffffff;
    --focus-ring: #0b57d0;
    --shadow: 0 12px 32px rgb(0 0 0 / 0.18);
  }

  @media (prefers-color-scheme: dark) {
    :root {
      --page-bg: #111114;
      --surface: #1b1b1f;
      --text: #f5f5f5;
      --text-muted: #c9c9cf;
      --hover-surface: #2c2c33;
      --border: #9a9aa2;
      --accent: #8ab4f8;
      --accent-text: #0b1220;
      --focus-ring: #8ab4f8;
      --shadow: 0 12px 32px rgb(0 0 0 / 0.6);
    }
  }

  *, *::before, *::after { box-sizing: border-box; }

  body {
    margin: 0;
    padding: 2rem 1rem 3rem;
    background: var(--page-bg);
    color: var(--text);
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    font-size: 1.0625rem;
    line-height: 1.55;
  }

  main { max-inline-size: 34rem; margin-inline: auto; }

  h1 { margin-block: 0 0.75rem; font-size: 1.5rem; line-height: 1.25; }
  h2 { margin: 0; font-size: 1.25rem; line-height: 1.3; }

  p { margin-block: 0 1rem; max-inline-size: 65ch; }
  .muted { color: var(--text-muted); }

  /* Visible focus for every keyboard-reachable control (WCAG 2.4.7).
     The ring is drawn outside the control so it never covers the icon. */
  :focus-visible {
    outline: 3px solid var(--focus-ring);
    outline-offset: 2px;
    border-radius: 0.25rem;
  }

  .button-primary {
    min-block-size: max(44px, 2.75rem);
    padding: 0.625rem 1.125rem;
    border: 1px solid var(--accent);
    border-radius: 0.375rem;
    background: var(--accent);
    color: var(--accent-text);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }

  /* --- Close button -----------------------------------------------------
     The X stays 20px. The button itself is at least 44x44 CSS px, so the
     hit area is large while the visual design is unchanged. Padding lives
     on the interactive element, never on a wrapper. */
  .icon-button {
    position: relative;
    display: inline-grid;
    place-items: center;
    flex: none;
    min-inline-size: max(44px, 2.75rem);
    min-block-size: max(44px, 2.75rem);
    margin: -0.5rem -0.5rem 0 0;
    padding: 0;
    border: 0;
    border-radius: 0.5rem;
    background: transparent;
    color: var(--text);
    cursor: pointer;
    transition: background-color 120ms ease-in-out;
  }

  .icon-button .icon {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    display: block;
  }

  .icon-button:hover,
  .icon-button:active { background-color: var(--hover-surface); }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }

  dialog {
    inline-size: min(30rem, calc(100vw - 2rem));
    max-block-size: min(85vh, 40rem);
    max-block-size: min(85dvh, 40rem);
    margin: auto;
    padding: 0;
    border: 1px solid var(--border);
    border-radius: 0.75rem;
    background: var(--surface);
    color: var(--text);
    box-shadow: var(--shadow);
    overflow: hidden;
  }

  /* Lay the dialog out only while open, so the closed element stays display:none. */
  dialog[open] { display: flex; flex-direction: column; }

  dialog::backdrop { background: rgb(0 0 0 / 0.55); }

  .dialog-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    padding: 1.5rem 1.5rem 0.75rem;
  }

  .dialog-header h2 { min-inline-size: 0; }

  .dialog-body {
    flex: 1 1 auto;
    min-block-size: 0;
    padding: 0 1.5rem;
    overflow-y: auto;
  }

  .dialog-actions { padding: 1rem 1.5rem 1.5rem; }

  .checkbox-row {
    display: flex;
    align-items: flex-start;
    gap: 0.625rem;
  }

  .checkbox-row input {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    margin-block-start: 0.2rem;
    accent-color: var(--accent);
    flex: none;
  }

  @media (forced-colors: active) {
    .icon-button { border: 1px solid ButtonBorder; }
    .icon-button:hover,
    .icon-button:active { background-color: Highlight; color: HighlightText; }
    :focus-visible { outline-color: Highlight; }
  }

  @media (prefers-reduced-motion: reduce) {
    .icon-button { transition: none; }
  }
</style>
</head>
<body>
<main>
  <h1 id="page-title" tabindex="-1">Notification settings</h1>
  <p>This page opens a modal dialog. The dialog has an icon-only close button: a 20&nbsp;px X whose clickable area is 44 by 44 CSS pixels.</p>
  <p class="muted">Close it with the X, the Escape key, or by saving.</p>
  <button type="button" id="open-dialog" class="button-primary">Open notification settings</button>
</main>

<dialog id="settings-dialog" aria-labelledby="dialog-title">
  <div class="dialog-header">
    <h2 id="dialog-title" tabindex="-1">Notification settings</h2>
    <button type="button" class="icon-button" id="close-dialog">
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
           stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false">
        <path d="M6 6l12 12M18 6L6 18"></path>
      </svg>
      <span class="visually-hidden">Close dialog</span>
    </button>
  </div>
  <div class="dialog-body">
    <p>Choose which notifications you receive. Closing this dialog without saving discards your changes.</p>
    <label class="checkbox-row" for="email-updates">
      <input type="checkbox" id="email-updates" checked>
      <span>Email me about product updates</span>
    </label>
  </div>
  <div class="dialog-actions">
    <button type="button" id="save-changes" class="button-primary">Save changes</button>
  </div>
</dialog>

<script>
  (function () {
    'use strict';

    var dialog = document.getElementById('settings-dialog');
    var openButton = document.getElementById('open-dialog');
    var closeButton = document.getElementById('close-dialog');
    var saveButton = document.getElementById('save-changes');
    var dialogTitle = document.getElementById('dialog-title');
    var pageTitle = document.getElementById('page-title');
    var trigger = null;

    openButton.addEventListener('click', function () {
      trigger = document.activeElement;
      dialog.showModal();
      dialogTitle.focus();
    });

    closeButton.addEventListener('click', function () {
      dialog.close('close');
    });

    saveButton.addEventListener('click', function () {
      dialog.close('saved');
    });

    dialog.addEventListener('close', function () {
      var target = trigger;
      trigger = null;
      if (target && target !== document.body && target.isConnected) {
        target.focus();
      } else {
        pageTitle.focus();
      }
    });
  })();
</script>
</body>
</html>
```

## 2. Key decisions

**A real `<button>`, no ARIA fabrication.** `type="button"` prevents accidental form submission, and native buttons already give Enter/Space activation, focusability, the button role, and pointer-cancellation behaviour on `click`. No `role`, no `tabindex`, no key handlers.

**Accessible name from visually hidden text, not `aria-label`.** `aria-label` is fragile: it can be stripped by sanitizers, is often skipped by translation pipelines, and disappears if the component is ever hand-edited. Hidden text inside the button is computed as the name content, survives translation tooling, and is exactly what the ARIA snapshot reported: `button "Close dialog"`. I chose "Close dialog" over bare "Close" because it stays unambiguous in a screen reader's button list; the site should use the same string everywhere (3.2.4). Since there is no visible *text*, 2.5.3 Label in Name has nothing to compare — but if a visible label or tooltip is ever added, that text must lead the accessible name.

**The icon stays 20px; the button does not.** `min-inline-size: max(44px, 2.75rem)` on the button gives a 44×44 target (2.5.5 AAA, comfortably above the 24×24 AA floor), with the padding on the interactive element itself — no wrapper. The measured bounding box is 44×44 with a 20×20 icon, and clicking 3px inside the padding corner still closes the dialog.

**Sizing in `rem`.** Both the target and the icon (`1.25rem` = 20px at the default 16px root) scale with the user's text-size setting; at a 32px root both doubled to 88×88 and 40×40 rather than leaving a 20px symbol beside 32px text. If brand insists on a fixed 20px icon, keep the 44px minimum in rem anyway.

**Native `<dialog>` + `showModal()`.** The background is inert and focus is contained by the browser, not by hand-rolled cycling. No `aria-modal`, no `role="dialog"` duplication — ARIA cannot do any of that work. The dialog is named with `aria-labelledby`, so the snapshot reads `dialog "Notification settings"`.

**Focus model.** Initial focus goes to the heading (`tabindex="-1"`) rather than the first control: this is an informational dialog, so reading from the top is the expected entry point, and it avoids landing a user straight on a destructive-ish X. Tab then runs heading → X → checkbox → Save changes and wraps; the page behind is never reachable. Enter and Space both close, Escape closes natively, and every path returns focus to the trigger. If the trigger has been removed while the dialog was open, focus falls back to the page `h1` instead of `<body>`.

**The close button can never scroll out of view** (2.4.11): the dialog is a flex column with `overflow: hidden`, the body scrolls, the header stays pinned. Measured: the 3px ring with 2px offset sits fully inside the dialog box, so the negative margin used for optical alignment neither shrinks the hit area nor clips the indicator.

**Colour and states.** No state is colour-only — hover/active add a background *and* the X remains present. Measured: icon 17.4:1 (light) / 15.8:1 (dark) against the surface, focus ring 6.39:1 / 8.15:1, dialog border 4.54:1 / 6.15:1, muted copy 8.86:1 / 10.41:1. In forced-colors the icon follows `currentColor`, a `ButtonBorder` outline appears, hover uses `Highlight`/`HighlightText`, and the focus ring is pinned to `Highlight`. Reduced motion removes the only transition. I deliberately did **not** add a `title` tooltip: it is unpredictable on touch and AT, and an X is a well-understood symbol.

## 3. Self-review I performed

I ran the planner pass first (requirements, AAA opportunities, owner roles) and then the critic pass (challenge anything that was only asserted). Two defects were caught and fixed before delivery:

- **Closed dialog rendering.** Styling `dialog { display: flex }` would have overridden the UA's `dialog:not([open]) { display: none }`, making a "closed" dialog visible. It is now scoped to `dialog[open]`.
- **Misleading first result.** My first name check ran while the dialog was closed, so the button was `display: none` and the query returned 0 matches — a false alarm, not a defect. Re-checked with the dialog open: exactly one match.

Everything else below is measured in Chromium via Playwright (in-memory page, no files written):

| Check | Evidence |
| --- | --- |
| Accessible name / role | `button "Close dialog"` in the ARIA snapshot; dialog named "Notification settings" |
| Target size | 44×44 at 1024px and at 320px viewport; 88×88 at 200% text size; icon 20px |
| Hit area | click 3px inside the padding corner closes; drag-off then release does **not** |
| Keyboard | Enter and Space close; Escape closes; focus returns to the trigger each time |
| Containment | Tab cycle stays inside the dialog; programmatic focus on the page button is refused while modal |
| Removed trigger | focus moves to `h1`, dialog closed |
| axe-core (wcag2a/2aa/21a/21aa/22aa/best-practice) | 0 violations, dialog closed and open |
| Reflow | 320px viewport: no horizontal scroll, close button fully in viewport; 320×256 also passes |
| Contrast | all pairs above ≥ 4.5:1 non-text and ≥ 6.3:1 text; dark mode verified separately |
| Forced colours / reduced motion | icon and border resolve to system colours; transition 0s |

**Known limits I am not hiding:** a heading receives programmatic focus, and Chromium paints the 3px `:focus-visible` ring around it — I consider that a feature (it shows sighted keyboard users where focus went), but a design team may want the ring scoped to controls, which would be a deliberate, logged deviation. Some screen readers announce the dialog role only when the dialog itself receives focus; if review with NVDA/VoiceOver shows the name is missed, the alternative is `tabindex="-1"` on the `<dialog>` plus focusing it. And `showModal()` is Baseline since 2022 — I shipped **no** partial fallback, because a half-implemented focus trap is worse than a documented support floor; older engines need the `inert` + focus-trap approach.

## 4. What I would still verify

Manual, with real assistive technology: NVDA + Firefox, JAWS + Chrome, VoiceOver on macOS/iOS and TalkBack (touch exploration and activation, since the X is a small visual target inside a padded control); speech input saying "click Close dialog" and confirming the name matches what people would say; real Windows High Contrast, not emulation; Safari's dialog focus-restoration quirks and Firefox's `::backdrop`; 400% browser zoom with text-only zoom and OS text scaling on a physical phone; and the trigger-removed and rapid open/close edge cases with a screen reader running. Contrast values were computed from resolved colours, not sampled from screenshots, so a pixel-level check on the real brand surfaces is still worth doing.

**ARRM grounding** (IDs verified against `data/arrm/arrm-all-tasks.csv`): INP-018 (2.4.7 focus visible — Front-End Development / Visual Design), CSS-022 (outline not set to none), CSS-027 (2.5.5 44×44 — Visual Design), CSS-028/CSS-029 (2.5.8 24×24 — Visual Design), CSS-020 (1.4.11 — Visual Design), INP-004/INP-005 (2.1.1 — Front-End Development), INP-012 (2.1.2), NAV-016 (2.4.3 focus returns to the initiator — Front-End Development / UX Design), CSS-023 (2.4.11). Open items needing a human owner: the site-wide naming string for this control (Content Authoring, 3.2.4) and whether the heading focus ring is kept (Visual Design).
