**goose-sighting-confirmation.html**
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Goose Sighting Confirmation</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <!-- Skip link -->
    <a href="#main-content" class="skip-link">Skip to main content</a>

    <!-- Main landmark -->
    <main id="main-content" role="main">
        <h1>Goose Sighting Confirmation</h1>
        <p id="success-message">Your goose sighting has been recorded successfully.</p>
        <h2>Details:</h2>
        <p id="date">Date: <span id="date-value">2022-01-01</span> <button class="edit-button" aria-label="Edit date">Edit</button></p>
        <p id="location">Location: <span id="location-value">123 Main St</span> <button class="edit-button" aria-label="Edit location">Edit</button></p>
        <p id="goose-type">Goose Type: <span id="goose-type-value">Canada Goose</span> <button class="edit-button" aria-label="Edit goose type">Edit</button></p>
        <button id="download-receipt" class="primary-action">Download Receipt</button>
        <button id="back-to-start" class="secondary-action">Back to Start</button>
    </main>

    <!-- Styles for light and dark presentations -->
    <style>
        :root {
            --primary-color: #007bff;
            --secondary-color: #6c757d;
            --background-color: #f8f9fa;
            --dark-background-color: #212529;
            --dark-text-color: #fff;
        }

        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
            background-color: var(--background-color);
            color: var(--dark-text-color);
        }

        body:has(--dark-background-color) {
            background-color: var(--dark-background-color);
            color: var(--dark-text-color);
        }

        .skip-link {
            position: absolute;
            top: -100px;
            left: -100px;
            visibility: hidden;
        }

        .skip-link:focus {
            visibility: visible;
        }

        main {
            max-width: 800px;
            margin: 40px auto;
            padding: 20px;
            background-color: var(--background-color);
            border: 1px solid var(--secondary-color);
            border-radius: 10px;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        }

        h1 {
            margin-top: 0;
        }

        h2 {
            margin-top: 20px;
        }

        #success-message {
            font-size: 18px;
            font-weight: bold;
            color: var(--primary-color);
        }

        #date, #location, #goose-type {
            margin-bottom: 10px;
        }

        #date-value, #location-value, #goose-type-value {
            font-weight: bold;
        }

        .edit-button {
            position: relative;
            top: 2px;
            right: 2px;
            background-color: transparent;
            border: none;
            padding: 0;
            cursor: pointer;
        }

        .edit-button:focus {
            outline: none;
        }

        .primary-action {
            background-color: var(--primary-color);
            color: #fff;
            padding: 10px 20px;
            border: none;
            border-radius: 10px;
            cursor: pointer;
        }

        .primary-action:hover {
            background-color: var(--primary-color) !important;
        }

        .secondary-action {
            background-color: var(--secondary-color);
            color: #fff;
            padding: 10px 20px;
            border: none;
            border-radius: 10px;
            cursor: pointer;
        }

        .secondary-action:hover {
            background-color: var(--secondary-color) !important;
        }

        @media (max-width: 320px) {
            main {
                max-width: 100%;
                margin: 20px 10px;
            }
        }
    </style>
</body>
</html>
```
**styles.css** (optional, but recommended for a more robust design)
```css
/* Add more styles here */
```
**Limitations:**

1. This code does not include any JavaScript functionality. If you need to add interactivity, you will need to write JavaScript code to handle events and update the page dynamically.
2. The design is basic and may not be suitable for a production-ready application. You may want to add more styles, typography, and layout adjustments to make it more visually appealing.
3. The code does not include any accessibility features beyond what is required by the specification. You may want to add more accessibility features, such as ARIA attributes, to make the page more accessible to users with disabilities.
4. The code does not include any error handling or validation. You may want to add error handling and validation to ensure that the page behaves correctly in different scenarios.

Note: This code is a basic implementation of the specification and may not cover all edge cases or requirements. You may need to modify it to fit your specific needs.
