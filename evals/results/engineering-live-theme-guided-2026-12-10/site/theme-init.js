/*
 * Runs before the page is painted so a saved theme applies without a flash.
 * If storage is blocked, the CSS prefers-color-scheme rules take over.
 */
(function () {
  try {
    var savedTheme = window.localStorage.getItem('clearwater-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', savedTheme);
    }
  } catch (error) {
    /* Storage can be blocked; the device colour setting is used instead. */
  }
})();
