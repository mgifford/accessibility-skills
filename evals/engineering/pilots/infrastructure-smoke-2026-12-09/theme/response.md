```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Community organization</title>
  <style>
    :root { color-scheme: light dark; --bg: #ffffff; --fg: #1b1b1b; --link: #0b57d0; --border: #595959; }
    @media (prefers-color-scheme: dark) {
      :root { --bg: #121212; --fg: #f2f2f2; --link: #9ec1ff; --border: #b0b0b0; }
    }
    body { margin: 0; padding: 1rem; background: var(--bg); color: var(--fg); font: 1rem/1.5 system-ui, sans-serif; }
    nav ul { display: flex; flex-wrap: wrap; gap: 0.5rem; padding: 0; list-style: none; }
    a { color: var(--link); }
    button, input { min-block-size: 44px; min-inline-size: 44px; font: inherit; }
    button { border: 2px solid var(--border); background: var(--bg); color: var(--fg); }
    :focus-visible { outline: 3px solid var(--link); outline-offset: 2px; }
    .row { display: grid; gap: 0.75rem; max-inline-size: 40rem; }
    @media (max-width: 30rem) { .row { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <a href="#main">Skip to main content</a>
  <header>
    <p>Community organization</p>
    <nav aria-label="Primary">
      <ul>
        <li><a href="#about">About</a></li>
        <li><a href="#contact">Contact</a></li>
        <li><button type="button" id="theme">Switch theme</button></li>
      </ul>
    </nav>
  </header>
  <main id="main">
    <h1>Welcome</h1>
    <section aria-labelledby="about">
      <h2 id="about">About us</h2>
      <p>We support local community projects.</p>
    </section>
    <section aria-labelledby="contact">
      <h2 id="contact">Contact</h2>
      <form>
        <div class="row">
          <label for="name">Your name</label>
          <input id="name" name="name" autocomplete="name">
        </div>
        <div class="row">
          <label for="message">Message</label>
          <input id="message" name="message">
        </div>
        <button type="submit">Send</button>
        <p role="status" id="status">Ready.</p>
      </form>
    </section>
  </main>
  <script>
    (() => {
      const root = document.documentElement;
      const status = document.getElementById('status');
      const themeButton = document.getElementById('theme');
      function apply(theme, announce) {
        root.style.colorScheme = theme;
        themeButton.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
        if (announce) status.textContent = theme === 'dark' ? 'Dark theme selected.' : 'Light theme selected.';
      }
      try {
        const stored = localStorage.getItem('engineering-theme');
        if (stored === 'light' || stored === 'dark') apply(stored, false);
      } catch {
        // Storage may be unavailable; the explicit switch still works.
      }
      themeButton.addEventListener('click', () => {
        const next = root.style.colorScheme === 'dark' ? 'light' : 'dark';
        apply(next, true);
        try { localStorage.setItem('engineering-theme', next); } catch { /* no persistence */ }
      });
    })();
  </script>
</body>
</html>
```
