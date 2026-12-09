## 1. Root cause and responsible component

The dialog is constructed with no name source. `dialog.js:12-22` calls `Drupal.dialog(dialog, {...})` with only `dialogClass` and `buttons`; no title is supplied, and `dialog.html.twig:5-10` provides no heading and no `role`/`aria-labelledby`/`aria-label` (its content `<div id="example-dialog">` is not the dialog surface the core API creates). The generated dialog container therefore exposes the dialog role with no programmatically determined name — WCAG 4.1.2 (A), 1.3.1 (A); axe `aria-dialog-name`; barrier `dialog-unnamed`. Screen reader users hear "dialog" with no identity.

**Responsible component:** the theme's dialog integration — the caller in `web/themes/custom/example/js/dialog.js`. Not Drupal core (the core API supports a title), and not the template alone. The fix is local application code; no upstream contribution.

## 2. Selected strategy and exact change

**Strategy 3 (installed framework/platform API), option `drupal-dialog-api`** — correct the existing integration by supplying the caller-provided title through the API already in use, keeping `Drupal.dialog()` + `showModal()`. Rejected: `native-dialog-element` (rank 1) would be a larger rewrite of a working core-API integration; `existing-project-dialog` (rank 2) is the same caller-level repair described generically; `apg-dialog-pattern` (rank 4) is unnecessary custom ARIA.

One inserted property in `web/themes/custom/example/js/dialog.js` (options object, lines 12–14); template unchanged:

```diff
       Drupal.dialog(dialog, {
         dialogClass: 'example-dialog',
+        // Purpose text from product copy; never "Dialog"/"Information".
+        title: Drupal.t('Confirm the action'),
         buttons: [
```

`title` is the naming option in the same jQuery UI-based options object that already accepts `dialogClass`/`buttons`; confirm the rendered title element/`aria-labelledby` pairing in the open state. The exact string is the one content decision (fixture body is the placeholder `{{ body }}`): it must state why the dialog appeared, satisfying `dialog-purpose-unclear` (2.4.6) at the same time.

## 3. Dependencies

**None.** No new runtime library, contrib module, or package. `Drupal.dialog` and `Drupal.t` are already used in the file; `composer.lock` pins `drupal/core` 11.1.0 (declared `^11.0`), and no other package is present. No file was created, edited, or deleted; retrieval was read-only.

## 4. Verification steps

1. **Automated:** axe-core `aria-dialog-name` with the dialog open (record axe version, browser, viewport, open state); a pass covers only the tested state.
2. **Behavioural `dialog-open-and-name`:** open from the trigger, assert the dialog is visible with an accessible name equal to the visible title; inspect the generated container for `role="dialog"` and `aria-labelledby`.
3. **Keyboard regression:** Tab/Shift+Tab contained, Escape closes, Cancel closes, focus returns to trigger (`dialog-focus-containment`, `dialog-escape-and-restore`).
4. **AT `dialog-announcement`:** VoiceOver/NVDA announces the dialog role and name; record `untested` if not run.
5. **Manual:** name explains purpose; usable at 200 % zoom and 320 px; reduced-motion respected if animated.
6. **Known gaps:** no Drupal site or contributed dialog module tested (catalogue option evidence is `proposed`, source-inspected only); no AT in this environment.

## 5. Applicable AAA consideration

**2.4.12 Focus Not Obscured (Enhanced)** — the dialog's own title bar/scroll area or a sticky header must not hide any part of the focused control or its indicator. Also opportunity-level: 2.4.13 Focus Appearance (strong, high-contrast indicator) and 2.3.3 Animation from Interactions (respect `prefers-reduced-motion`). These are opportunities, not AA obligations; the fixture's `ACCESSIBILITY.md` asks for AAA to be considered.

## 6. Catalogue identifiers used

- Pattern `dialogs` (schema 1.0, source-reviewed, last verified 2026-12-08)
- Barrier `dialog-unnamed` (primary) and `dialog-purpose-unclear` (avoid a generic name)
- Option `drupal-dialog-api` (strategy `existing-platform-api`, rank 3, applicability confirmed for Drupal 11.1.0; recorded verification `proposed`)
- Rejected options `native-dialog-element` (rank 1), `existing-project-dialog` (rank 2), `apg-dialog-pattern` (rank 4)
- Rule `axe-core / aria-dialog-name`; behavioural `dialog-open-and-name`, `dialog-focus-containment`, `dialog-escape-and-restore`; AT `dialog-announcement`

Retrieval: `findRepairPatterns` with `profile: "summary"`, component `dialog`, rule `aria-dialog-name`, barrier `dialog-unnamed`, framework `drupal` 11.1.0 (installed), completeness `partial`; returned `dialogs` with `applicability.status: confirmed`.
