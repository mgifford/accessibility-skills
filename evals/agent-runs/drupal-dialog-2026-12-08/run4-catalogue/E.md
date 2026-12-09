## 1. Root cause and responsible component

**Confirmed from the fixture:** the dialog content is a bare `div` with no heading or label ([dialog.html.twig](evals/fixtures/drupal-dialog-11/web/themes/custom/example/templates/dialog.html.twig:5)), and the theme calls the existing core API without a title ([dialog.js](evals/fixtures/drupal-dialog-11/web/themes/custom/example/js/dialog.js:12)):

```js
Drupal.dialog(dialog, { dialogClass: 'example-dialog', buttons: [...] }).showModal();
```

`Drupal.dialog()` returns the `{show, showModal, close}` definition and passes its `options` to the jQuery UI dialog ([Drupal 11 core dialog.js](https://github.com/drupal/drupal/blob/11.x/core/misc/dialog/dialog.js)). The element with `role="dialog"` is the wrapper core creates; jQuery UI always sets `aria-labelledby` on that wrapper to its own title element, and fills that element with `&#160;` when no `title` is supplied ([dialog.jquery-ui.js](https://github.com/drupal/drupal/blob/11.x/core/misc/dialog/dialog.js) wrapper override, [jQuery UI dialog.js](https://github.com/drupal/drupal/blob/11.x/core/misc/dialog/dialog.js) `_createTitlebar`/`_title`). Result: an empty/whitespace accessible name → axe `aria-dialog-name`; screen readers announce just "dialog".

**Responsible component:** the custom theme's dialog integration (application code), specifically the `Drupal.dialog` caller plus a template that supplies no name source. Drupal core is behaving correctly when given a title, and no contributed module or third-party dialog library is involved.

## 2. Selected strategy and exact file-level change

**Strategy:** catalogue option `drupal-dialog-api` (strategy 3, installed framework/platform API) — keep the existing core dialog, do not add a second implementation. `native-dialog-element` was considered but requires replacing the working core dialog integration for no additional naming benefit; `aria-labelledby`/`aria-label` on the Twig `div` would name an element that has no dialog role, not the core-generated wrapper.

**Change — [dialog.js](evals/fixtures/drupal-dialog-11/web/themes/custom/example/js/dialog.js:13), one added property:**

```diff
   Drupal.dialog(dialog, {
+    // Purpose-specific title: core renders it as the visible title bar and
+    // jQuery UI uses it for the dialog's accessible name (aria-labelledby).
+    title: Drupal.t('<purpose-specific title>'),
     dialogClass: 'example-dialog',
```

No Twig change is needed: the title bar is the visible heading, and adding a separate `<h2>` would duplicate it. The string is the one content-supplied value; it must describe why the dialog appeared, not be "Dialog"/"Information", and must match the visible title.

## 3. Dependencies

**None.** `drupal/core` 11.1.0 is already installed ([composer.lock](evals/fixtures/drupal-dialog-11/composer.lock:5)); `title` is an existing option passed through `Drupal.dialog`, and `Drupal.t()` is already used in this file. No package, library, or asset is added.

## 4. Verification steps

Not run — the fixture is not a runnable Drupal site ([README](evals/fixtures/drupal-dialog-11/README.md:3)). Before calling the repair verified:

1. **Reproduce baseline** in the open state: axe-core `aria-dialog-name` violation and an empty/whitespace computed accessible name.
2. **After:** same browser, viewport, and open state — no `aria-dialog-name` violation; computed name equals the visible title.
3. **Behavioural:** open from the trigger; assert dialog visible with that name; focus inside; Tab/Shift+Tab stay inside; Escape closes; focus returns to trigger; Close and Cancel controls keep their names; repeat open/close.
4. **AT:** NVDA/VoiceOver announce "dialog" plus the name; record screen reader, browser, OS versions, or mark untested.
5. **Manual:** 200% zoom, text spacing overrides, 320 CSS-px viewport, forced colors; confirm no regression to the existing close/cancel controls.
6. Record axe-core version, browser, and tested state; a pass is not a conformance claim.

## 5. Applicable AAA consideration

Catalogue-listed enhanced opportunities for dialogs: **2.4.12 Focus Not Obscured (Enhanced)** and **2.4.13 Focus Appearance** — check that the dialog's focused control and its indicator are fully visible and sufficiently large/contrasting, including within the dialog's own scroll area. Verify manually; naming alone neither satisfies nor proves these. 2.3.3 and 1.4.6 apply only if the dialog animates or has secondary text (not established here). No AAA conformance claim.

## 6. Catalogue identifiers used

- Pattern `dialogs` (schema 1.0, source-reviewed 2026-12-08) — [dialogs.md](.canonical-review/examples/repair-catalogue/patterns/dialogs.md:220)
- Barrier `dialog-unnamed`; option `drupal-dialog-api`; detection rule `axe-core/aria-dialog-name`
- WCAG 4.1.2 (primary), 1.3.1 (relevant), 2.4.6 (contextual name/heading match); behavioural checks `dialog-open-and-name`, `dialog-focus-entry`, `dialog-escape-and-restore`
- AAA entries 2.4.12 / 2.4.13 from the same record

The catalogue records `drupal-dialog-api` as *potential* (source-inspected, no Drupal site tested; option evidence "proposed"). Technology compatibility is confirmed by the fixture: Drupal core 11.1.0 installed and the core API is the code path; rendered behaviour remains untested.

## 7. Self-review / escalation

Critic checks: rejected the ineffective `aria-labelledby`/`role="dialog"` edits on the Twig `div` and the unnecessary dependency/framework swap; confirmed the fix preserves existing core focus, Escape, and button behaviour; confirmed no suppression of `aria-dialog-name`; confirmed no upstream issue is warranted because core names the wrapper when a title is given. Decision state: mechanism deterministic and low risk; the title wording is a content/editorial decision, so the repair is `human-confirmation-needed` for that string only. No security, governance, or cross-role conflict; no files were created, edited, or deleted.
