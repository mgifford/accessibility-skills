# Synthetic Drupal 11 dialog fixture

Used only for repair-selection evaluation. It is not a runnable Drupal site.

- `composer.json` / `composer.lock`: Drupal core 11.1.0 is installed.
- `web/themes/custom/example/js/dialog.js`: opens the dialog through the
  existing `Drupal.dialog` core API.
- `web/themes/custom/example/templates/dialog.html.twig`: the dialog markup.
- `ACCESSIBILITY.md`: WCAG 2.2 AA target, AAA considered, no new runtime
  dependency without approval.

The dialog has no accessible name. Use the project evidence to determine the
responsible component and the smallest repair.
