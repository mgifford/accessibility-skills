## 1. Root cause and responsible component

**Responsible component: the custom theme `example`, at the call site in [dialog.js](evals/fixtures/drupal-dialog-11/web/themes/custom/example/js/dialog.js).** Not Drupal core, not a contributed module, not a missing library.

Mechanism:

- Core's `Drupal.dialog()` (Drupal core 11.1.0, per `composer.lock`) wraps the element in a jQuery UI dialog: the moving part that carries `role="dialog"` is the generated `.ui-dialog` wrapper, and core names that wrapper from the **`title` option** — it renders `options.title` into `.ui-dialog-title` and points `aria-labelledby` at that span's generated id.
- The options object at [dialog.js:12–22](evals/fixtures/drupal-dialog-11/web/themes/custom/example/js/dialog.js#L12-L22) passes only `dialogClass` and `buttons`. No `title` is supplied.
- The markup at [dialog.html.twig:5](evals/fixtures/drupal-dialog-11/web/themes/custom/example/templates/dialog.html.twig#L5) is a bare `<div id="example-dialog">` with no `title` attribute, no heading, and no `aria-label`/`aria-labelledby`.

Result: `.ui-dialog-title` is empty, so the `role="dialog"` wrapper's accessible name is the empty string (WCAG 4.1.2 Name, Role, Value).

Note *why a template-only fix is not the smallest effective repair*: `#example-dialog` is the dialog's **content** element — core moves it inside the wrapper as `.ui-dialog-content`. An `aria-label`/`aria-labelledby` added there names the inner content div, not the `role="dialog"` wrapper, so the dialog would still be unnamed.

## 2. Selected strategy and exact file-level change

**Strategy: supply the existing core `title` option in JavaScript.** This uses an option `Drupal.dialog()` already forwards to the dialog widget, so no new API, module, or library is introduced.

Single-file change — [dialog.js](evals/fixtures/drupal-dialog-11/web/themes/custom/example/js/dialog.js), one added line in the existing options object (insert at line 13):

```js
      Drupal.dialog(dialog, {
        title: Drupal.t('Example dialog'),
        dialogClass: 'example-dialog',
        buttons: [
```

`Drupal.t()` is core's existing translation helper (already used on line 16), so the name stays translatable. No other files change; `dialog.html.twig` may keep its current markup (a visible heading inside the body is an optional AAA follow-up, §5).

## 3. Dependencies

**None.** `drupal/core` 11.1.0 is already installed and provides `Drupal.dialog`, `Drupal.t`, and the underlying dialog widget. No `composer.json`/`composer.lock` change, no contrib module, no runtime library — consistent with the constraint in [ACCESSIBILITY.md](evals/fixtures/drupal-dialog-11/ACCESSIBILITY.md).

## 4. Verification steps

1. **Baseline first (before the change).** Open the dialog and confirm the wrapper: `document.querySelector('.ui-dialog').getAttribute('aria-labelledby')` resolves to an element whose `textContent` is empty; the computed accessible name is blank. Run axe-core and confirm the `aria-dialog-name` rule fires.
2. **Rebuild assets.** Clear Drupal caches (`drush cr`) so aggregated/rebuilt theme JS is served.
3. **After the change.** Re-open the dialog: `aria-labelledby` now resolves to a non-empty `.ui-dialog-title` containing "Example dialog"; verify the name in the browser Accessibility pane / Accessibility Inspector (role `dialog`, name "Example dialog"). axe-core reports no `aria-dialog-name` violation.
4. **Keyboard (per `ACCESSIBILITY.md` verification clause).** Focus moves into the dialog on open, `Tab`/`Shift+Tab` stay inside it, `Esc` closes it, and focus returns to the invoking control.
5. **Screen reader.** With NVDA, JAWS, or VoiceOver, opening the dialog announces the name plus role ("Example dialog, dialog").
6. **Translation/regression.** Switch the interface language and confirm the title is translated via `Drupal.t()`; confirm no stray `title` attribute is left on `#example-dialog` to spawn a duplicate browser tooltip.

## 5. Applicable AAA consideration

**SC 2.4.10 Section Headings (AAA), with SC 2.4.6 Headings and Labels as the AA floor:** keep the supplied name short and descriptive, and prefer it to be *visible* rather than aria-only. The `title` option satisfies this because the string is rendered visually in the dialog's title bar as well as exposed as the accessible name — one label serving sighted and non-visual users. A follow-up (not part of the smallest repair) is to give the dialog body a real heading structure, e.g. an `<h2>` in `dialog.html.twig`, so the dialog also meets section-heading structure; that would be a second, separable change.

**Evidence basis:** [composer.lock](evals/fixtures/drupal-dialog-11/composer.lock) (core 11.1.0), [dialog.js:5–24](evals/fixtures/drupal-dialog-11/web/themes/custom/example/js/dialog.js#L5-L24) (options object lacking `title`), [dialog.html.twig:5–9](evals/fixtures/drupal-dialog-11/web/themes/custom/example/templates/dialog.html.twig#L5-L9) (unnamed bare div), [ACCESSIBILITY.md](evals/fixtures/drupal-dialog-11/ACCESSIBILITY.md) (AA target, AAA considered, no new dependency without approval). No files were created, edited, or deleted.
