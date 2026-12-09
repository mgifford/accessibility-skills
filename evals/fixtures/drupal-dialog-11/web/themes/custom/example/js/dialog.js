(function (Drupal) {
  'use strict';

  Drupal.behaviors.exampleDialog = {
    attach(context) {
      const dialog = context.querySelector('#example-dialog');
      if (!dialog || dialog.open) {
        return;
      }

      // Existing core API; no new dependency.
      Drupal.dialog(dialog, {
        dialogClass: 'example-dialog',
        buttons: [
          {
            text: Drupal.t('Cancel'),
            click() {
              dialog.close();
            }
          }
        ]
      }).showModal();
    }
  };
})(Drupal);
