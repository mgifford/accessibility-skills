/*
 * Clearwater Community Association — behaviour
 *
 * The site is complete without JavaScript:
 *  - the device colour setting drives the theme;
 *  - all updates are visible;
 *  - the form still validates natively and falls back to email.
 * This file adds the theme override, update filtering, form checking and the
 * print shortcut. It makes no network requests.
 */
(function () {
  'use strict';

  var THEME_KEY = 'clearwater-theme';
  var root = document.documentElement;
  var statusRegion = document.getElementById('status');

  /** Put a short message in the polite live region. */
  function announce(message) {
    if (statusRegion) {
      statusRegion.textContent = message;
    }
  }

  // Controls that only make sense with JavaScript are marked data-js-only.
  document.querySelectorAll('[data-js-only]').forEach(function (element) {
    element.hidden = false;
  });

  /* ------------------------------------------------------------------ *
   * Theme: system default, optional saved override.
   * ------------------------------------------------------------------ */

  var themeSelect = document.getElementById('theme-select');
  var themeNote = document.getElementById('theme-note');

  var canStoreTheme = (function () {
    try {
      var testKey = '__clearwater_storage_test__';
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      return true;
    } catch (error) {
      return false;
    }
  })();

  function readStoredTheme() {
    if (!canStoreTheme) {
      return null;
    }
    try {
      var value = window.localStorage.getItem(THEME_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (error) {
      return null;
    }
  }

  function applyTheme(mode) {
    if (mode === 'light' || mode === 'dark') {
      root.setAttribute('data-theme', mode);
    } else {
      root.removeAttribute('data-theme');
    }
    if (themeSelect) {
      themeSelect.value = mode;
    }
  }

  function themeAnnouncement(mode) {
    if (mode === 'light') {
      return 'Light theme on.';
    }
    if (mode === 'dark') {
      return 'Dark theme on.';
    }
    return 'Theme now follows your device setting.';
  }

  if (themeSelect) {
    applyTheme(readStoredTheme() || 'system');

    themeSelect.addEventListener('change', function () {
      var mode = themeSelect.value;
      var saved = true;

      applyTheme(mode);

      if (canStoreTheme) {
        try {
          if (mode === 'system') {
            window.localStorage.removeItem(THEME_KEY);
          } else {
            window.localStorage.setItem(THEME_KEY, mode);
          }
        } catch (error) {
          saved = false;
        }
      } else {
        saved = false;
      }

      if (themeNote) {
        themeNote.hidden = saved;
      }

      announce(
        themeAnnouncement(mode) +
          (saved
            ? ''
            : ' This browser cannot save the choice, so it will reset when you reload.')
      );
    });

    // Keep another tab of the site in step.
    window.addEventListener('storage', function (event) {
      if (event.key === THEME_KEY) {
        applyTheme(
          event.newValue === 'light' || event.newValue === 'dark'
            ? event.newValue
            : 'system'
        );
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * Update filters on the home page.
   * ------------------------------------------------------------------ */

  var filterToolbar = document.querySelector('[data-filter-toolbar]');

  if (filterToolbar) {
    var updateItems = Array.prototype.slice.call(
      document.querySelectorAll('#update-list [data-category]')
    );
    var filterButtons = Array.prototype.slice.call(
      filterToolbar.querySelectorAll('[data-filter]')
    );
    var updateCount = document.getElementById('update-count');
    var categoryNames = {
      events: 'Events',
      programs: 'Programs',
      notices: 'Notices'
    };

    function applyFilter(category, shouldAnnounce) {
      var shown = 0;

      updateItems.forEach(function (item) {
        var matches = category === 'all' || item.dataset.category === category;
        item.hidden = !matches;
        if (matches) {
          shown += 1;
        }
      });

      filterButtons.forEach(function (button) {
        button.setAttribute(
          'aria-pressed',
          button.dataset.filter === category ? 'true' : 'false'
        );
      });

      if (updateCount) {
        updateCount.textContent =
          category === 'all'
            ? 'Showing all ' + shown + ' updates.'
            : 'Showing ' + shown + ' of ' + updateItems.length +
              ' updates in ' + categoryNames[category] + '.';
      }

      if (shouldAnnounce) {
        announce(
          category === 'all'
            ? 'Showing all ' + shown + ' updates.'
            : 'Showing ' + shown + ' of ' + updateItems.length +
              ' updates in ' + categoryNames[category] + '.'
        );
      }
    }

    filterButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        applyFilter(button.dataset.filter, true);
      });
    });

    applyFilter('all', false);
  }

  /* ------------------------------------------------------------------ *
   * Print shortcut (the button only appears when JavaScript runs).
   * ------------------------------------------------------------------ */

  var printButton = document.getElementById('print-page');
  if (printButton) {
    printButton.addEventListener('click', function () {
      window.print();
    });
  }

  /* ------------------------------------------------------------------ *
   * Contact form: custom checking, error summary, honest demo outcome.
   * ------------------------------------------------------------------ */

  var form = document.getElementById('contact-form');

  if (form) {
    var summary = document.getElementById('error-summary');
    var summaryList = document.getElementById('error-summary-list');
    var confirmation = document.getElementById('confirmation');
    var confirmationTitle = document.getElementById('confirmation-title');
    var writeAnother = document.getElementById('write-another');

    // Use our own messages; without JavaScript the browser's native
    // validation and the mailto fallback still work.
    form.noValidate = true;

    var fields = {
      name: {
        input: document.getElementById('name'),
        error: document.getElementById('name-error'),
        label: 'Your name',
        validate: function (value) {
          var text = value.trim();
          if (!text) {
            return 'Enter your name.';
          }
          if (text.length < 2) {
            return 'Enter your name using at least 2 characters.';
          }
          return '';
        }
      },
      email: {
        input: document.getElementById('email'),
        error: document.getElementById('email-error'),
        label: 'Email address',
        validate: function (value) {
          var text = value.trim();
          if (!text) {
            return 'Enter your email address.';
          }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)) {
            return 'Enter an email address in the format name@example.com.';
          }
          return '';
        }
      },
      message: {
        input: document.getElementById('message'),
        error: document.getElementById('message-error'),
        label: 'Message',
        validate: function (value) {
          var text = value.trim();
          if (!text) {
            return 'Enter a message.';
          }
          if (text.length < 10) {
            return 'Write at least 10 characters so we can help.';
          }
          if (text.length > 600) {
            return 'Keep your message to 600 characters or fewer.';
          }
          return '';
        }
      }
    };

    function setFieldState(field, message) {
      if (message) {
        field.input.setAttribute('aria-invalid', 'true');
        field.error.textContent = 'Error: ' + message;
        field.error.hidden = false;
      } else {
        field.input.removeAttribute('aria-invalid');
        field.error.textContent = '';
        field.error.hidden = true;
      }
    }

    function validateField(field) {
      var message = field.validate(field.input.value);
      setFieldState(field, message);
      return message;
    }

    function showSummary(errors) {
      summaryList.textContent = '';

      errors.forEach(function (entry) {
        var item = document.createElement('li');
        var link = document.createElement('a');
        link.href = '#' + entry.field.input.id;
        link.textContent = entry.field.label + ': ' + entry.message;
        link.addEventListener('click', function (event) {
          event.preventDefault();
          entry.field.input.focus();
        });
        item.appendChild(link);
        summaryList.appendChild(item);
      });

      summary.hidden = false;
      summary.focus();
    }

    Object.keys(fields).forEach(function (key) {
      var field = fields[key];

      // Errors are only shown on submit, so nothing moves under the pointer
      // while someone is clicking the submit button. Once a field is marked
      // invalid, typing in it re-checks straight away.
      field.input.addEventListener('input', function () {
        if (field.input.getAttribute('aria-invalid') === 'true') {
          validateField(field);
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var errors = [];

      Object.keys(fields).forEach(function (key) {
        var field = fields[key];
        var message = validateField(field);
        if (message) {
          errors.push({ field: field, message: message });
        }
      });

      if (errors.length > 0) {
        confirmation.hidden = true;
        showSummary(errors);
        return;
      }

      summary.hidden = true;
      summaryList.textContent = '';
      form.reset();
      form.hidden = true;
      confirmation.hidden = false;

      if (confirmationTitle) {
        confirmationTitle.focus();
      }
    });

    if (writeAnother) {
      writeAnother.addEventListener('click', function () {
        confirmation.hidden = true;
        form.hidden = false;
        fields.name.input.focus();
      });
    }
  }
})();
