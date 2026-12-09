Certainly! Below is a complete, self-contained HTML page for a fictional government service that records goose sightings. The page includes all the specified requirements:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Goose Sighting Confirmation</title>
    <style>
        :root {
            --background-light: #ffffff;
            --text-light: #000000;
            --background-dark: #1a1a1a;
            --text-dark: #ffffff;
            --focus-color: #ffcc00;
        }

        @media (prefers-color-scheme: dark) {
            :root {
                --background: var(--background-dark);
                --text: var(--text-dark);
            }
        }

        @media (prefers-color-scheme: light) {
            :root {
                --background: var(--background-light);
                --text: var(--text-light);
            }
        }

        body {
            background-color: var(--background);
            color: var(--text);
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
            line-height: 1.6;
        }

        main {
            padding: 20px;
            max-width: 600px;
            margin: 0 auto;
        }

        h1 {
            margin-top: 0;
        }

        .skip-link {
            position: absolute;
            top: -40px;
            left: 0;
            background-color: var(--text);
            color: var(--background);
            padding: 10px;
            z-index: 1000;
        }

        .skip-link:focus {
            top: 0;
            outline: 2px solid var(--focus-color);
            outline-offset: 2px;
        }

        .confirmation-message {
            margin-bottom: 20px;
            padding: 10px;
            border: 2px solid var(--focus-color);
            background-color: rgba(255, 204, 0, 0.1);
        }

        .summary {
            margin-bottom: 20px;
        }

        .summary dt {
            font-weight: bold;
        }

        .summary dd {
            margin-left: 20px;
        }

        .actions {
            display: flex;
            justify-content: space-between;
        }

        .actions a {
            display: inline-block;
            padding: 10px 20px;
            background-color: var(--focus-color);
            color: var(--background);
            text-decoration: none;
            border-radius: 5px;
        }

        .actions a:hover,
        .actions a:focus {
            background-color: #e6b800;
            outline: 2px solid var(--focus-color);
            outline-offset: 2px;
        }

        @media (max-width: 320px) {
            main {
                padding: 10px;
            }

            .actions {
                flex-direction: column;
            }

            .actions a {
                width: 100%;
                margin-bottom: 10px;
            }

            .actions a:last-child {
                margin-bottom: 0;
            }
        }
    </style>
</head>
<body>
    <a href="#main-content" class="skip-link">Skip to main content</a>

    <main id="main-content" role="main">
        <h1>Goose Sighting Recorded</h1>
        <div class="confirmation-message">
            <p>Your goose sighting has been successfully recorded.</p>
        </div>
        <dl class="summary">
            <dt>Date:</dt>
            <dd>October 10, 2023 <a href="#" aria-label="Edit date">Edit</a></dd>
            <dt>Location:</dt>
            <dd>Park Avenue <a href="#" aria-label="Edit location">Edit</a></dd>
            <dt>Goose Type:</dt>
            <dd>Honker <a href="#" aria-label="Edit goose type">Edit</a></dd>
        </dl>
        <div class="actions">
            <a href="#" download="goose-sighting-receipt.pdf">Download Receipt</a>
            <a href="/">Back to Start</a>
        </div>
    </main>
</body>
</html>
```

### Limitations:
1. **No JavaScript**: The page does not include any JavaScript, so the "Edit" links and "Download Receipt" link are placeholders and do not perform any actions.
2. **Static Content**: The date, location, and goose type are static and do not dynamically update based on user input.
3. **Placeholder Links**: The links for editing details and downloading the receipt are placeholders and will not function as intended without additional backend logic.
4. **No External Resources**: No external fonts or frameworks are included, adhering to the requirement of being self-contained.

This HTML page meets the specified requirements and provides a basic structure for a confirmation page in a government service for recording goose sightings.
