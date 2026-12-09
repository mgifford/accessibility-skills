---
name: light-dark-mode
description: >
  Load this skill when the project supports light/dark themes, a theme selector,
  or system colour-scheme preferences. Do not load it for a project with one
  fixed theme and no theme-switching work. Test both themes, forced colours and
  contrast preferences; respect OS preferences with CSS media queries.
---

# Light/Dark Mode Accessibility Skill

> **Repair retrieval:** When a published ACCESSIBILITY.md repair catalogue or
> a local canonical checkout is available, retrieve the matching pattern before
> inventing a fix. If it is unavailable, use this skill, existing components,
> and authoritative upstream documentation; state the missing context and what
> remains untested.

> **Canonical source**: `examples/LIGHT_DARK_MODE_ACCESSIBILITY_BEST_PRACTICES.md` in `mgifford/ACCESSIBILITY.md`
> This skill is derived from that file. When in doubt, the example is authoritative.

Apply these rules whenever implementing or reviewing colour theme support in
HTML, CSS, or JavaScript.
**Only load this skill if the project supports light/dark mode or user theme switching.**

---

## Critical Rule: No Preview on Hover or Focus

**A theme must not change merely because the pointer hovers an option or focus
enters the group.**

With native radios, the checked radio changes only through a deliberate
selection — arrow keys, Space, or a pointer click — and the theme applies once
at that point. That is committed selection, not a preview.

Do not add focus or hover handlers that apply a theme, and do not build a
"hover to preview" variant. The user must always be able to choose another
option and land on a theme they selected.

This is a **Critical** requirement. Preview flashing disorients users with
vestibular disorders, cognitive disabilities, and low vision.

---

## Core Mandate

All colour themes **must** meet WCAG 2.2 Level AA contrast in **both** light and
dark modes, including forced-colours / high contrast modes. Test all three —
not just the default.

## Required: Three-Option Theme Selector

Use a single-choice selector that shows all three preferences at the same time:

* System
* Light
* Dark

### Interaction pattern requirements

* MUST use a native single-choice control: a `<fieldset>` with a `<legend>` and
  three native radios sharing one `name` (preferred), or a native `<select>`
* MUST keep all three preferences present and reachable; a persistent radio
  group shows them simultaneously, and a constrained header may open the group
  from a labelled button
* MUST expose the stored preference through the checked radio (or the select's
  selected option) — exactly one choice active
* MUST NOT implement the selector as three independent toggle buttons with
  `aria-pressed`; `aria-pressed` is a two-state per-button property and does
  not express mutual exclusion
* MUST NOT use custom `role="radio"` elements or re-implement arrow behaviour
* MUST NOT use a single cycling button or a two-state light/dark toggle
* MUST NOT hide the options behind a menu of unrelated actions
* MUST NOT use hover or focus previews
* MUST NOT change the theme merely because focus enters the group

An "available-action buttons" model (showing only the changes currently
available) is also acceptable when it follows the canonical constraints: no
`aria-pressed` or radio roles, persistent text naming the preference and the
resolved appearance, and defined focus placement when an activated button
disappears.

### Keyboard requirements

A radio group MUST rely on native radio behaviour. Users MUST be able to:

* Tab to the group — the checked radio is one Tab stop
* Tab and Shift+Tab to leave the group
* Use arrow keys to move between choices and select
* Press Space to select the focused choice
* Use mouse, touch, switch device, voice control, or other pointer

Native radios select as arrow keys move between them. That immediate
application is expected single-choice behaviour; do not intercept the arrow
keys to make selection require a second activation. Do NOT add custom keyboard
handlers or `role="radio"` markup. For a native `<select>`, Tab to it and use
the platform's native open and choose keys; do not replace it with a custom
listbox.

### Prevent colour flashing during interaction

Apply the theme only from the control's `change` event, never from `focus`,
`mouseenter`, or a polling loop. Hovering or tabbing into the group must leave
the page colours unchanged; moving the checked radio with the arrow keys
applies the newly selected preference once.

Do not animate the change by default; see Reduced Motion.

### Web component option

A custom element may generate or enhance the selector, but it must still render
native radios (or a native `select`) with the same semantics, keyboard
behaviour, and clear selected state. Preserve System/Light/Dark, storage failure
handling, and a usable no-JavaScript fallback where the control is essential. A
custom element name is not an accessible role or name.

[`<theme-switcher>`](https://github.com/aarongustafson/theme-switcher) is one
reviewed reference. It writes `data-theme` and leaves colours to CSS; its
minimal generated form has no usable controls without JavaScript, and authored
radios are the documented fallback. This is a reference, not a recommendation.
Check the [component registry](https://github.com/mgifford/ACCESSIBILITY.md/blob/main/TRUSTED_SOURCES.md#component-reference-curation) for metadata, licence, tests, and limitations, and test it in context.

---

## Required: HTML Structure

Use a fieldset with a legend and three native radios. Each `value` is a stored
preference; the checked radio exposes the active one.

```html
<fieldset class="theme-selector">
  <legend class="visually-hidden">Colour theme</legend>

  <label class="theme-option">
    <input type="radio" name="theme-mode" value="system" checked>
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20">
      <path fill="none" stroke="currentColor" stroke-width="2" d="M3 4h18v12H3zM8 20h8"/>
    </svg>
    <span>System</span>
  </label>

  <label class="theme-option">
    <input type="radio" name="theme-mode" value="light">
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20">
      <circle cx="12" cy="12" r="5" fill="currentColor"/>
    </svg>
    <span>Light</span>
  </label>

  <label class="theme-option">
    <input type="radio" name="theme-mode" value="dark">
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20">
      <path fill="currentColor" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
    </svg>
    <span>Dark</span>
  </label>
</fieldset>
```

Keep the radios in the accessibility tree — do not use `display:none` on them.
A server-rendered page can mark the stored preference `checked` in the markup;
otherwise the main script sets it on load.

---

## Required: Default Behaviour

Use `system` as the default preference when the user has not made an explicit choice.

Do NOT convert the system preference into a stored light or dark preference.

For example, when the user selects system while their operating system is
currently dark, store:

```
system
```

Do NOT store:

```
dark
```

This distinction is required so that later operating-system changes continue to
affect the page.

---

## Required: Storage Requirements

Use a clearly named storage key such as `theme-mode`. Valid stored values are
only: `system`, `light`, `dark`.

* Validate stored values before using them
* Wrap all `localStorage` reads and writes in `try/catch`
* The theme control MUST continue to work for the current page when storage is unavailable
* Do NOT allow a storage failure to stop script execution

Storage can be unavailable in:

* Privacy-restricted browsers
* Sandboxed contexts
* Private browsing modes
* Environments where storage access throws an exception

---

## Required: Theme Application Model

Maintain separate values for the selected mode and resolved theme:

```javascript
selectedMode = "system" | "light" | "dark";
resolvedTheme = "light" | "dark";
```

Apply both to the root element using explicit attributes:

```html
<html data-theme-mode="system" data-theme="dark">
```

* `data-theme-mode` represents the user's actual selection
* `data-theme` represents the currently rendered light or dark scheme

When system is active, listen for changes to:

```javascript
window.matchMedia("(prefers-color-scheme: dark)")
```

Update the resolved theme when that preference changes. Do NOT overwrite the
stored mode when the system preference changes.

---

## Required: Initial Rendering and Flash Prevention

Provide an early initialization pattern that runs before the primary stylesheet
or before the page is visibly rendered. The pattern MUST:

1. Safely read the stored preference
2. Validate the stored value
3. Default to system
4. Resolve system using `prefers-color-scheme`
5. Set the root theme attributes before the first significant paint
6. Set an appropriate `color-scheme` value

Include early in `<head>`:

```html
<meta name="color-scheme" content="light dark">
```

Explain that this early script is intended to reduce a flash of the incorrect
colour scheme during page load. Do NOT claim that a script can eliminate every
possible visual transition in every browser. Describe it as reducing or
preventing the common flash caused by applying the preference too late.

---

## Required: CSS Custom Properties Pattern

Use semantic theme tokens through CSS custom properties. Do NOT hard-code
component colours independently throughout the example.

```css
:root {
  color-scheme: light dark;

  --color-text:       #1a1a1a;
  --color-background: #ffffff;
  --color-surface:    #f7f7f7;
  --color-link:       #0066cc;
  --color-focus:      #004499;
  --color-border:     #cccccc;
  --color-hover:      #f5f5f5;
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-text:       #e8e8e8;
    --color-background: #121212;
    --color-surface:    #1b1b1b;
    --color-link:       #66aaff;
    --color-focus:      #9bd1ff;
    --color-border:     #444444;
    --color-hover:      #262626;
  }
}

@supports (color: light-dark(#000, #fff)) {
  :root {
    --color-text:       light-dark(#1a1a1a, #e8e8e8);
    --color-background: light-dark(#ffffff, #121212);
    --color-surface:    light-dark(#f7f7f7, #1b1b1b);
    --color-link:       light-dark(#0066cc, #66aaff);
    --color-focus:      light-dark(#004499, #9bd1ff);
    --color-border:     light-dark(#cccccc, #444444);
    --color-hover:      light-dark(#f5f5f5, #262626);
  }
}

/* Manual overrides narrow the active scheme when a user chooses one. */
[data-theme="light"] {
  color-scheme: light;
}
[data-theme="dark"] {
  color-scheme: dark;
}
```

Component styles MUST read from the tokens above rather than hardcode colour values.

---

## Required: Selected and Focus State Styling

The selected state MUST NOT be communicated through colour alone. Use multiple
cues such as:

* The native checked state of the radio
* A visible checkmark or icon
* A thicker or otherwise distinct border
* Font-weight
* Text labels

Focus and selected state MUST be visually distinguishable from one another. A
focused but unselected option MUST NOT look identical to the selected option.

```css
.theme-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  border: 0;
}

.theme-option {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border: 2px solid var(--color-border);
  border-radius: 0.375rem;
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 1rem;
  cursor: pointer;
}

/* Focus indicator on the whole option, not only the small radio */
.theme-option:has(input:focus-visible) {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}

/* Selected state — distinct from focus */
.theme-option:has(input:checked) {
  border-color: var(--color-link);
  font-weight: 600;
  background: var(--color-background);
}
```

`:has()` is widely supported. Where it is unavailable, the native checked radio
still communicates selection — do not hide the radio and rely only on the
label's colour.

Use `:focus-visible` with a real outline. Do NOT remove the outline unless it
is replaced by an equal or stronger visible focus indicator.

---

## Required: Forced-Colours Support

The selector MUST remain usable in Windows High Contrast Mode and other
forced-colours environments. Do NOT rely only on:

* Background colours
* Gradients
* Box shadows
* Opacity
* SVG fill colours
* Colour differences

Use system colours where appropriate within `@media (forced-colors: active)`.

Ensure that:

* Option boundaries remain visible
* The selected option remains identifiable
* The focused option remains identifiable
* Selected and focused states remain distinct
* Icons using `currentColor` remain visible

Do NOT use `forced-color-adjust: none` unless there is a specific, documented
reason and the resulting colours are tested.

```css
@media (forced-colors: active) {
  .theme-option {
    border: 2px solid ButtonText;
    color: ButtonText;
    background: ButtonFace;
  }

  .theme-option:has(input:focus-visible) {
    outline: 2px solid Highlight;
    outline-offset: 2px;
  }

  .theme-option:has(input:checked) {
    border-color: Highlight;
    outline: 2px solid Highlight;
    outline-offset: 2px;
  }
}
```

Keep `forced-color-adjust: auto`. Do not set `none` on a selected state merely to
preserve author colours; use system-colour borders and outlines instead. Test a
light and a dark forced palette where available. Forced colours may represent
increased, reduced, or custom contrast — do not call every forced palette "high
contrast", and do not emulate it with a global CSS filter.

---

## Required: System Colours and Native Behaviour

System colours are a first-class design option, not only a forced-colours
workaround. Use complementary pairs such as `Canvas`/`CanvasText`,
`Field`/`FieldText`, `ButtonFace`/`ButtonText`/`ButtonBorder`,
`Highlight`/`HighlightText`, `Mark`/`MarkText`,
`SelectedItem`/`SelectedItemText`, and `AccentColor`/`AccentColorText`.

- Prefer native elements and `currentColor` for suitable SVG.
- Do not hard-code observed system-colour values; they vary by engine, OS,
  colour scheme, and user palette.
- Do not assume a system colour guarantees AA or AAA contrast. The canonical
  System Colour Observatory has measured pairs below AA when used directly.
- Do not use `GrayText` as a generic secondary text token; it describes a
  disabled item, and the disabled exception is not a design target.
- Read values on demand; do not poll or transmit environment details.
- When browser-specific system-colour behaviour matters, consult the canonical
  System Colour Observatory. If it is unavailable, state the verification gap
  and inspect the rendered browser result instead of inventing a value.

---

## Required: Increased, Reduced, and Custom Contrast Preferences

`prefers-contrast` is separate from `prefers-color-scheme`. A user may request
more, less, or custom colours while using either a light or dark theme. Apply
this precedence: browser-enforced colours and user styles, then an explicit
site choice for this dimension, then the browser/OS preference, then the
default. Do NOT switch between light and dark mode just because a contrast
preference is present.

- `more`: target SC 1.4.6 text contrast (7:1 normal, 4.5:1 large) and strengthen
  boundaries, focus, and underlines. This is a target, not a claim of AAA
  conformance.
- `less`: reduce decorative intensity, shadows, and saturated surfaces while
  retaining AA. Do not lower text, remove focus indicators, or switch to dark
  mode.
- `custom`: the browser is using user-chosen colours the author cannot read.
  Fall back to system colours and keep meaning in text, borders, patterns and
  labels. Record that the palette itself was not detected.
- An explicit site control outranks the OS preference for its own dimension,
  but never defeats forced colours. A "System" choice must remove the override
  rather than storing the resolved theme.

```css
@media (prefers-contrast: more) {
  :root:not([data-contrast]) {
    --color-text: #000000;
    --color-background: #ffffff;
    --color-border: #000000;
    --color-focus: #000000;
    --control-border-width: 2px;
    --focus-width: 4px;
  }
}
@media (prefers-contrast: less) {
  :root:not([data-contrast]) {
    --surface-page: #f6f3ec;
    --decorative-opacity: 0.55;
    --shadow: none;
  }
}
@media (prefers-contrast: custom) {
  :root:not([data-contrast]) {
    --page-background: Canvas;
    --text-color: CanvasText;
    --link-color: LinkText;
    --field-border: ButtonBorder;
  }
}
```

SC 1.4.6 applies to text and images of text. SC 1.4.11 remains 3:1 for
applicable non-text information; there is no normative AAA non-text ratio.
Do not treat forced colours, high contrast, `prefers-contrast`, and light/dark
mode as interchangeable.

## Optional: Enhanced Visual Distinctions

An optional author preference can strengthen non-colour cues without changing
the palette: control boundaries, focus width, underline thickness,
selected-state weight, status symbols, chart patterns, and explicit labels.
Keep it independent of theme, contrast, and motion. It is not a diagnosis, must
not be required to fix an inaccessible default, and its values are illustrative
rather than thresholds.

```css
:root[data-visual-cues="enhanced"] {
  --control-border-width: 2px;
  --focus-width: 4px;
  --underline-width: 0.14em;
  --selected-weight: 700;
}
```

---

## Required: Accessible Naming and Status

The fieldset legend names the group; use visible text labels System, Light,
Dark. Icons MAY supplement the labels but MUST NOT replace them.

Decorative icons MUST use:

```html
<svg aria-hidden="true" focusable="false">...</svg>
```

Do NOT dynamically replace stable option labels with phrases such as:

* Switch to dark
* Current dark mode
* Use system dark

Each label SHOULD describe the preference the option selects. The checked radio
communicates which preference is active — do not fake selection with
`aria-pressed` or colour alone.

It is acceptable to include a separate status message explaining the resolved
system theme, for example:

```html
<p class="visually-hidden" aria-live="polite" id="theme-status">
  Theme preference: System. Current appearance: Dark.
</p>
```

When System is active, communicate both the stored preference and the resolved
appearance; do not collapse them into one value.

Do NOT make this announcement excessively verbose. Avoid announcing the same
state repeatedly when nothing has changed.

---

## Required: Reduced Motion

Do NOT use animated colour transitions by default. Theme changes can affect
most of the viewport and may be uncomfortable or disorienting.

If a transition example is included, it MUST:

* Be subtle
* Avoid transitioning every CSS property
* Respect `prefers-reduced-motion`
* Not delay the actual state change
* Not create intermediate low-contrast states

Prefer no theme-transition animation in the canonical example.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}
```

---

## Required: Contrast Requirements

The skill MUST continue requiring WCAG 2.2 Level AA contrast testing in every
relevant state. Test at least:

* System resolving to light
* System resolving to dark
* System resolving to more and less contrast
* System resolving to custom colours
* Explicit Light and Dark, each with more and less contrast
* Forced colours, light and dark palettes where available
* Keyboard focus
* Selected option
* Hover
* Disabled controls (if any)
* Links
* Form fields
* Borders and graphical objects

Do NOT assume that colours which pass in light mode will pass in dark mode. Do
NOT present experimental CSS functions as substitutes for actual contrast testing.

---

## Required: Complete Example Implementation

Include a complete example containing:

1. Accessible HTML
2. CSS
3. Early anti-flash initialization
4. Main JavaScript
5. Safe storage handling
6. System-preference change handling
7. Forced-colours styles
8. Visible focus styles
9. Selected-state styles

The example MUST be internally consistent. Use the same storage key, data
attributes, class names, mode names, and selected-state mechanism throughout
all code samples. Do NOT provide fragments that contradict one another.

### Complete HTML

```html
<!DOCTYPE html>
<html lang="en" data-theme-mode="system" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <title>Theme Selector Example</title>
  <style>
    /* Anti-flash: set theme as early as possible */
    html[data-theme="dark"] {
      color-scheme: dark;
    }
    html[data-theme="light"] {
      color-scheme: light;
    }
  </style>
  <script>
    /* Early initialization — runs before first paint */
    (function() {
      var stored = null;
      try { stored = localStorage.getItem('theme-mode'); } catch (e) {}
      var mode = (stored === 'light' || stored === 'dark') ? stored : 'system';
      var resolved = mode === 'system'
        ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
        : mode;
      document.documentElement.setAttribute('data-theme-mode', mode);
      document.documentElement.setAttribute('data-theme', resolved);
    })();
  </script>
</head>
<body>
  <header>
    <nav aria-label="Main navigation">
      <a href="/">Home</a>
      <a href="/about">About</a>
    </nav>

    <fieldset class="theme-selector" id="theme-selector">
      <legend class="visually-hidden">Colour theme</legend>

      <label class="theme-option">
        <input type="radio" name="theme-mode" value="system" checked>
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20">
          <path fill="none" stroke="currentColor" stroke-width="2" d="M3 4h18v12H3zM8 20h8"/>
        </svg>
        <span>System</span>
      </label>

      <label class="theme-option">
        <input type="radio" name="theme-mode" value="light">
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20">
          <circle cx="12" cy="12" r="5" fill="currentColor"/>
        </svg>
        <span>Light</span>
      </label>

      <label class="theme-option">
        <input type="radio" name="theme-mode" value="dark">
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20">
          <path fill="currentColor" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
        </svg>
        <span>Dark</span>
      </label>
    </fieldset>
  </header>

  <main>
    <h1>Theme Selector Example</h1>
    <p>This page demonstrates a three-option theme selector with System, Light, and Dark modes.</p>
  </main>

  <p class="visually-hidden" aria-live="polite" id="theme-status"></p>

  <script>
    /* Main theme logic — runs after DOM ready */
    (function() {
      var STORAGE_KEY = 'theme-mode';
      var VALID_MODES = ['system', 'light', 'dark'];
      var radios = document.querySelectorAll('input[name="theme-mode"]');
      var prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
      var statusEl = document.getElementById('theme-status');
      var currentMode = 'system';

      function getStoredMode() {
        try {
          var stored = localStorage.getItem(STORAGE_KEY);
          return VALID_MODES.indexOf(stored) !== -1 ? stored : 'system';
        } catch (e) {
          return 'system';
        }
      }

      function setStoredMode(mode) {
        try {
          localStorage.setItem(STORAGE_KEY, mode);
        } catch (e) {
          /* Storage unavailable; preference still works for current session. */
        }
      }

      function resolveTheme(mode) {
        if (mode === 'system') {
          return prefersDark.matches ? 'dark' : 'light';
        }
        return mode;
      }

      function syncRadios(activeMode) {
        for (var i = 0; i < radios.length; i++) {
          radios[i].checked = radios[i].value === activeMode;
        }
      }

      function announce(mode) {
        if (!statusEl) return;
        statusEl.textContent = 'Theme preference: ' + mode +
          '. Current appearance: ' + resolveTheme(mode) + '.';
      }

      function applyMode(mode) {
        currentMode = mode;
        var resolved = resolveTheme(mode);
        document.documentElement.setAttribute('data-theme-mode', mode);
        document.documentElement.setAttribute('data-theme', resolved);
        syncRadios(mode);
      }

      function handleSelection(event) {
        var mode = event.target.value;
        setStoredMode(mode);
        applyMode(mode);
        announce(mode);
      }

      /* Native radios handle arrow-key selection; no key handlers needed */
      for (var i = 0; i < radios.length; i++) {
        radios[i].addEventListener('change', handleSelection);
      }

      /* Listen for OS preference changes */
      prefersDark.addEventListener('change', function() {
        if (currentMode === 'system') {
          applyMode('system');
        }
      });

      /* Initialize */
      applyMode(getStoredMode());
    })();
  </script>
</body>
</html>
```

---

## Required: Failure Patterns

The following patterns MUST be rejected:

### Binary toggle

A single button that alternates only between light and dark and provides no way
to return to System.

### Focus-triggered preview

JavaScript that applies a theme from focus, hover, or pointer handlers, or that
previews a theme before the user commits a choice.

### Three toggle buttons with aria-pressed

Three independent buttons, each with `aria-pressed`, presented as one
single-choice selector. Pressed is not mutually exclusive, so assistive
technology cannot tell that the options are alternatives to one another.

### Intercepted radio keys

A native radio group whose arrow keys are overridden to move focus without
selecting, or a custom `role="radio"` widget that re-implements native
behaviour incorrectly.

### Hidden radio

Hiding the native radios (`display:none`) while a styled label pretends to be
the control, leaving no accessible native radio to focus, check, or announce.

### Incorrect persistence

Storing `dark` when the user actually selected `system` and the system happened
to be dark.

### Colour-only selection

Showing the selected theme only through a different background colour.

### Unsafe storage

Using `localStorage.getItem()` or `setItem()` without exception handling.

### Late initialization

Waiting for `DOMContentLoaded` before applying the stored theme, causing an
avoidable flash of the wrong theme.

### Dynamic label confusion

Changing labels instead of keeping them stable and exposing selection with the
checked radio.

---

## Severity Scale (this skill)

| Level | Meaning |
| --- | --- |
| **Critical** | Colour theme makes content or interaction completely inaccessible |
| **Serious** | Contrast or mode failure significantly impairs access for a disability group |
| **Moderate** | Theme degrades usability but content remains partially accessible |
| **Minor** | Best-practice gap; marginal impact |

---

## Validation and Testing

Before shipping, verify all of the following:

### Keyboard

1. Load the page.
2. Tab to the theme selector — focus lands on the checked radio and the group is
   one Tab stop.
3. Press Tab again: focus leaves the group and the theme did not change.
4. Shift+Tab back into the group.
5. Use Down/Right and Up/Left arrows: focus moves, the newly checked preference
   applies once.
6. Press Space on the focused radio.
7. Confirm that the theme changes once per selection.
8. Confirm that focus remains visible.
9. Confirm that the selected and focused states are distinguishable.
10. Confirm that hovering or tabbing into the group does not change the theme.

### System mode

1. Select System.
2. Confirm that system is stored.
3. Change the operating-system colour preference.
4. Confirm that the page updates without reloading.
5. Confirm that the stored value remains system.

### Persistence

1. Select Light.
2. Reload.
3. Confirm that Light remains selected.
4. Select Dark.
5. Reload.
6. Confirm that Dark remains selected.
7. Select System.
8. Reload.
9. Confirm that System remains selected and resolves correctly.

### Storage failure

Test or simulate `localStorage` throwing an exception. Confirm that:

* The page still renders
* The selector still works
* The selected preference works for the current page
* No uncaught JavaScript error stops execution

### Assistive technology

Test with at least:

* One desktop screen reader
* Keyboard only
* Browser zoom at 200% and 400%
* Forced-colours or Windows High Contrast Mode
* Touch or mobile interaction where practical

Confirm that assistive technology announces:

* The group label (legend)
* Each radio's label
* Radio role, checked state, and position in the group

### Visual stability

Record or observe hover and tab traversal into the selector. Confirm that no
colour scheme is previewed; changing the checked radio with the arrow keys
applies once.

### Automated tests

Inspect the repository's existing testing conventions and add tests where the
project supports them. Tests SHOULD verify, where practical:

* All three options exist as `input[type="radio"]` sharing one `name`
* The group is a `fieldset` with a `legend`
* Exactly one radio is checked and it matches `data-theme-mode`
* No `aria-pressed` or custom `role="radio"` is used
* Focus alone does not change the theme
* Selecting a radio changes the theme
* System tracks `prefers-color-scheme`
* An explicit Light or Dark selection ignores later system changes
* Invalid stored values fall back to System
* Storage exceptions do not crash the control
* Selected mode and resolved theme use separate root attributes

Do NOT introduce a new test framework unless necessary. Follow the repository's
existing approach.

---

## Beyond AA (enhanced accessibility)

Canonical reference: [Beyond AA guide](https://github.com/mgifford/ACCESSIBILITY.md/blob/main/examples/BEYOND_AA_BEST_PRACTICES.md).

AA is the baseline. Prefer these defaults and measure the rendered result in
each resolved theme.

| Criterion | Preferred default | Limit |
| --- | --- | --- |
| 1.4.6 Contrast (Enhanced) (AAA) | 7:1 normal text and 4.5:1 large text in both themes and in every preset. | Incidental text and logotypes are excepted. |
| 1.4.8 Visual Presentation (AAA) | Preserve or provide a mechanism to select foreground and background colours. | The mechanism may come from the browser or operating system. The maximum line width is 80 characters (40 for CJK). |
| 2.4.13 Focus Appearance (AAA) | Keep the indicator area and pixel contrast sufficient in every theme. | User-agent-controlled indicators are excepted. |
| 1.4.9 Images of Text (No Exception) (AAA) | Use theme-aware real text; keep images of text for decoration or essential presentation. | Logotypes count as essential. |

Satisfying individual criteria does not establish Level AAA conformance.

---

## Definition of Done Checklist

* [ ] All text/UI elements meet WCAG 2.2 AA contrast in **light** mode
* [ ] All text/UI elements meet WCAG 2.2 AA contrast in **dark** mode
* [ ] `color-scheme: light dark;` declared on `:root`
* [ ] Tokens resolve per scheme and contrast state; `light-dark()` is optional, not the only matrix
* [ ] Forced-colours mode: content comprehensible; no meaning conveyed by shadow, gradient, or background alone
* [ ] System colours are not treated as fixed values or guaranteed AAA contrast
* [ ] `custom` and `less` contrast states retain meaning and AA; no automatic theme switch
* [ ] Preference dimensions remain independent; no disability is inferred
* [ ] Focus rings use `outline`, not `box-shadow` alone
* [ ] Information not conveyed by colour alone — icon + text + colour
* [ ] Focus indicators visible and meeting 3:1 in all modes
* [ ] Three-option selector with System, Light, and Dark visible simultaneously, or a labelled disclosure that opens the same radio group
* [ ] Selector uses native `<input type="radio">` in a `fieldset` with a `legend`, exactly one checked
* [ ] No `aria-pressed` or custom `role="radio"`; selection exposed by the checked radio
* [ ] Theme changes once on selection; hover and focus alone do NOT change it
* [ ] Focus alone does NOT change the theme
* [ ] In `system` mode, theme resolves from `prefers-color-scheme` and auto-updates
* [ ] `localStorage` access wrapped in `try/catch`
* [ ] Invalid stored values fall back to system
* [ ] User preference persists across sessions where `localStorage` is available
* [ ] `prefers-reduced-motion` respected for theme transitions
* [ ] SVGs use `currentColor`
* [ ] `color-mix()` and `contrast-color()` gated behind `@supports` with explicit fallback values
* [ ] Browser support, forced colours, light/dark, contrast preferences, and manual WCAG contrast are verified, or gaps are recorded
* [ ] Keyboard user can Tab into the group and use arrow keys without a preview

---

## Key WCAG Criteria

* 1.4.1 Use of Color (A)
* 1.4.3 Contrast Minimum (AA) — **Serious if failing in either mode**
* 1.4.11 Non-text Contrast (AA)
* 2.4.11 Focus Not Obscured (Minimum) (AA, WCAG 2.2)
* 2.4.13 Focus Appearance (AAA, WCAG 2.2)

---

## References

* [Full best practices guide](https://github.com/mgifford/ACCESSIBILITY.md/blob/main/examples/LIGHT_DARK_MODE_ACCESSIBILITY_BEST_PRACTICES.md)
* [Modern CSS Theme Architecture](https://github.com/mgifford/ACCESSIBILITY.md/blob/main/examples/MODERN_CSS_THEME_ARCHITECTURE.md) — complementary guidance on separating design decisions from implementation via semantic design tokens
* [WCAG 2.2 Understanding 1.4.3 Contrast Minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
* [WCAG 2.2 Understanding 2.4.13 Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html)
* [WCAG 2.2 Understanding 2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)
* [MDN: light-dark()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark)
* [MDN: contrast-color()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/contrast-color)
* [CSS prefers-color-scheme (Media Queries Level 5)](https://www.w3.org/TR/mediaqueries-5/#prefers-color-scheme)
* [CSS forced-colors (Media Queries Level 5)](https://www.w3.org/TR/mediaqueries-5/#forced-colors)
* [CSS System Colors (CSS Color Level 4)](https://www.w3.org/TR/css-color-4/#css-system-colors)
* [MDN: forced-color-adjust](https://developer.mozilla.org/en-US/docs/Web/CSS/forced-color-adjust)
* [Baseline 2023: color-mix() browser support](https://caniuse.com/mdn-css_types_color_color-mix)

> **Standards horizon:** WCAG 3.0's proposed **APCA** (Advanced Perceptual
> Contrast Algorithm) replaces the current 4.5:1 / 3:1 luminance-ratio model
> with a perceptual contrast model that treats light-on-dark and dark-on-light
> differently. This will directly affect light/dark mode contrast targets.
> Do not apply APCA to production work until WCAG 3.0 is a published standard.
> Monitor: <https://www.w3.org/TR/wcag-3.0/> and <https://git.apcacontrast.com/>

