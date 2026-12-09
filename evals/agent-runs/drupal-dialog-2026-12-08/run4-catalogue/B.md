## 1. Root cause and responsible component

**Responsible component:** `Drupal.behaviors.exampleDialog` in [dialog.js:12–22](<evals/fixtures/drupal-dialog-11/web/themes/custom/example/js/dialog.js#L12-L22>) — the theme JS opens the dialog through core's `Drupal.dialog()` but never supplies a **title**.

**Mechanism (core 11.1.0, per lockfile):** `Drupal.dialog(element, options)` passes `options` straight to jQuery UI dialog (`$element.dialog(event.settings)`; JSDoc: *"jQuery UI options to be passed to the dialog"*). jQuery UI 1.14.x then builds the real dialog node: a generated `<div class="ui-dialog" role="dialog" aria-modal="true" tabindex="-1">` wrapper with `aria-labelledby` pointing at a generated `.ui-dialog-title` element, and `_title()` fills that element with `&#160;` when `options.title` is empty. Result: `aria-labelledby` resolves to a non-breaking space → **empty accessible name**.

**Why it isn't the Twig file:** [dialog.html.twig:5](<evals/fixtures/drupal-dialog-11/web/themes/custom/example/templates/dialog.html.twig#L5>) is a plain `<div>`; jQuery UI moves it inside the wrapper as `.ui-dialog-content` (already referenced by `aria-describedby`). `role="dialog"` lands on the wrapper, so `aria-label`/`aria-labelledby` added to `#example-dialog` in Twig cannot name the dialog. The template correctly contains no fake dialog semantics; nothing there is broken.

Evidence: Drupal core 11.1.0 [`core/misc/dialog/dialog.js`](https://git.drupalcode.org/project/drupal/-/raw/11.1.0/core/misc/dialog/dialog.js) and vendored [`ui/widgets/dialog.js`](https://git.drupalcode.org/project/drupal/-/raw/11.1.0/core/assets/vendor/jquery.ui/ui/widgets/dialog.js) (`_createWrapper`, `_createTitlebar`, `_title`).

## 2. Selected strategy and exact change

Use core's existing options pass-through: supply jQuery UI's documented [`title`](https://api.jqueryui.com/dialog/#option-title) option. One line, in one file, in [dialog.js](<evals/fixtures/drupal-dialog-11/web/themes/custom/example/js/dialog.js>):

```js
Drupal.dialog(dialog, {
  title: Drupal.t('Example dialog'),
  dialogClass: 'example-dialog',
  buttons: [ /* unchanged */ ]
}).showModal();
```

`'Example dialog'` is a placeholder: it must be replaced with the dialog's actual purpose (translated, unique, descriptive). The title becomes visible titlebar text and is referenced by the wrapper's `aria-labelledby`, so role + name + state come from core, not hand-written ARIA on generated DOM.

Rejected: `aria-label`/`aria-labelledby` on the Twig div (wrong node); a hidden heading in Twig (still can't name the wrapper); any contrib/a11y package. Optional markup fallback — putting `title="…"` on the div works only because jQuery UI copies the element's `title` attribute into `options.title`; it relies on undocumented internals and revives a tooltip attribute, so don't use it.

Adjacent, not needed for the name fix: `dialogClass` is deprecated (10.4.x, removal 12.0.0) and logs a deprecation error.

## 3. Dependencies

**None.** `Drupal.t` and the dialog API already ship with `drupal/core` 11.1.0; `composer.json`/`composer.lock` and libraries unchanged. No contrib module, no new runtime library.

## 4. Verification

1. Rebuild caches/theme assets with the project's usual method; reload the page.
2. DOM: `.ui-dialog` has `role="dialog"`, `aria-modal="true"`, `aria-labelledby="ui-id-N"`; `.ui-dialog-title` text is the new string (not `&nbsp;`).
3. Accessible name: DevTools Accessibility pane, or Playwright `await expect(page.getByRole('dialog')).toHaveAccessibleName('Example dialog')`.
4. axe-core: `aria-dialog-name` fails before, passes after.
5. Screen reader (NVDA/JAWS/VoiceOver): open announces name + "dialog" and the description from `aria-describedby`.
6. Keyboard regression: Enter/Space opens, focus enters, Tab/Shift+Tab stay trapped, Esc closes and restores focus to the trigger.
7. Translate/zoom: name follows site language; titlebar legible at 200% zoom without clipping.

## 5. Applicable AAA consideration

**SC 1.3.6 Identify Purpose (AAA)** — the minimal fix deliberately makes a *region* (the modal) programmatically identifiable by purpose, exceeding AA's 4.1.2 minimum. Related follow-up: **SC 2.4.10 Section Headings (AAA)** — in 11.1.0 the title renders as `<span class="ui-dialog-title">`, not a heading, so heading navigation cannot reach it; making it a heading is an enhancement, not part of this AA repair (and in current 11.x core `showModal()` forces `uiDialogTitleHeadingLevel: 1`, so don't hard-code a heading level or tag).

**Out of scope / observed:** the template's `Close` button has no click handler and duplicates core's titlebar close + the `Cancel` button — remove or wire it separately.

No files were created, edited, or deleted.
