```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Goose Sighting Recorded</title>
    <style>
        /* Light and dark theme support */
        :root {
            --background-color: #f0f0f0;
            --text-color: #000;
            --success-color: #008000;
            --link-color: #00698f;
        }
        @media (prefers-color-scheme: dark) {
            :root {
                --background-color: #333;
                --text-color: #fff;
                --success-color: #00ff00;
                --link-color: #66d9ef;
            }
        }
        /* Forced colors support */
        @media (forced-colors: active) {
            :root {
                --background-color: Canvas;
                --text-color: CanvasText;
                --success-color: LinkText;
                --link-color: LinkText;
            }
        }
        body {
            background-color: var(--background-color);
            color: var(--text-color);
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
        }
        .main {
            display: block;
        }
        .success-message {
            background-color: var(--success-color);
            color: var(--text-color);
            padding: 1em;
            text-align: center;
        }
        .summary {
            padding: 1em;
        }
        .actions {
            padding: 1em;
            text-align: center;
        }
        a {
            color: var(--link-color);
            text-decoration: none;
        }
        a:hover {
            text-decoration: underline;
        }
        /* Visible keyboard focus */
        a:focus {
            outline: 2px solid var(--link-color);
        }
        /* Reflow layout at 320 CSS pixels */
        @media (max-width: 320px) {
            .summary {
                flex-direction: column;
            }
        }
    </style>
</head>
<body>
    <a href="#main" class="skip-link">Skip to main content</a>
    <main id="main" class="main" role="main">
        <h1>Goose Sighting Recorded</h1>
        <div class="success-message">
            <p>Your goose sighting has been recorded successfully!</p>
        </div>
        <div class="summary">
            <p>Date: <span>2023-03-01</span> (<a href="#">Change</a>)</p>
            <p>Location: <span>Central Park</span> (<a href="#">Change</a>)</p>
            <p>Goose Type: <span>Canada Goose</span> (<a href="#">Change</a>)</p>
        </div>
        <div class="actions">
            <a href="#" download="goose-sighting-receipt.pdf">Download Receipt</a>
            <a href="#">Back to Start</a>
        </div>
    </main>
</body>
</html>
```

Limitations:

* This example does not include any JavaScript functionality, so the "Change" links and "Download Receipt" link do not have any actual functionality.
* The layout is basic and may not be suitable for all devices or screen sizes.
* The example does not include any accessibility features beyond what is required by the task, such as screen reader support or high contrast mode.
* The example uses a simple color scheme and does not include any images or other media that may require additional accessibility considerations.
