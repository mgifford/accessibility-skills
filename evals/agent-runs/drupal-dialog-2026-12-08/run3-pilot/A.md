## 1. Root cause and responsible component

The element exposed with `role="dialog"` has no name source. The theme's behavior opens the dialog through core's `Drupal.dialog()` wrapper and passes only `dialogClass` and `buttons` — no `title`. jQuery UI (which backs `Drupal.dialog`) names the generated dialog wrapper from the `title` option it renders into the titlebar; with no title, the wrapper's name computes empty. The template offers no fallback either: `#example-dialog` is a plain `<div>` with no heading, `aria-label`, or `aria-labelledby`, and a heading inside the body content would not name the generated wrapper anyway.

**Responsible component:** the theme dialog behavior, [dialog.js:12](evals/fixtures/drupal-dialog-11/web/themes/custom/example/js/dialog.js#L12-L22) — the call site that opens the dialog. Template ([dialog.html.twig:5](evals/fixtures/drupal-dialog-11/web/themes/custom/example/templates/dialog.html.twig#L5)) is a contributing factor (no heading) but cannot itself supply the dialog's name. WCAG 2.2 SC 4.1.2 Name, Role, Value (AA).

## 2. Selected strategy and exact file-level change

Strategy: use the existing core dialog API's `title` option — the same option Drupal core dialog code uses — rather than adding ARIA to a wrapper the theme does not control, or converting to a native `<dialog>` (which would fight `Drupal.dialog`'s own wrapper).

Only change: one line in `dialog.js`:

```diff
       Drupal.dialog(dialog, {
+        title: Drupal.t('Example dialog'),
         dialogClass: 'example-dialog',
```

Use a purpose-specific, plain-language string; wrap in `Drupal.t()` so it stays translatable. No template change, no new library, no core patch.

## 3. Dependencies

**None.** `Drupal.dialog` and `Drupal.t` are already provided by core libraries the theme already loads ([composer.json](evals/fixtures/drupal-dialog-11/composer.json), [composer.lock](evals/fixtures/drupal-dialog-11/composer.lock) — `drupal/core` 11.1.0, nothing added). Consistent with [ACCESSIBILITY.md](evals/fixtures/drupal-dialog-11/ACCESSIBILITY.md) "prefer existing platform capabilities."

## 4. Verification steps

1. **Before/after evidence:** in DevTools, select the `.ui-dialog` wrapper (`role="dialog"`) and confirm its computed name is empty before, and `"Example dialog"` after (Accessibility pane).
2. **Automated:** run axe-core — the `aria-dialog-name` rule should go from violation to pass; add a Playwright assertion `getByRole('dialog', { name: 'Example dialog' })`.
3. **Keyboard:** trigger the dialog; focus moves inside, Tab stays within (no escape behind the modal), Esc closes, focus returns to the trigger.
4. **Screen reader:** NVDA (Chrome/Firefox) and VoiceOver (Safari) announce "dialog, Example dialog" on open, and the title is announced once, not duplicated.
5. **Visual:** titlebar renders without layout regression and the new title text maintains contrast.

## 5. Applicable AAA consideration

- **SC 1.4.6 Contrast (Enhanced):** the title is now visible text — verify it reaches 7:1 against the titlebar background, not just the 4.5:1 AA floor.
- **SC 2.4.12 Focus Not Obscured (Enhanced):** with a fixed-position modal, confirm the new titlebar never covers any part of the focused control when content scrolls.
- **SC 3.1.5 Reading Level:** keep the title wording plain and specific so it works as both name and section heading.
