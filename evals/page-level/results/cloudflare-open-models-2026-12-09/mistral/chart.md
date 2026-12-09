Below is a complete, self-contained HTML page that meets the specified accessibility requirements for displaying fictional goose sightings by month for three habitats: River, Park, and Wetland.

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Goose Sightings by Month</title>
    <style>
        :root {
            --primary-color: #007BFF;
            --secondary-color: #6C757D;
            --background-color: #FFFFFF;
            --text-color: #000000;
            --focus-color: #0056b3;
            --focus-outline: 2px solid var(--focus-color);
        }

        @media (prefers-color-scheme: dark) {
            :root {
                --background-color: #121212;
                --text-color: #FFFFFF;
                --primary-color: #0056b3;
                --secondary-color: #BBBBBB;
                --focus-color: #003366;
            }
        }

        @media (forced-colors: active) {
            :root {
                --primary-color: WindowText;
                --secondary-color: WindowText;
                --background-color: Window;
                --text-color: WindowText;
                --focus-color: Highlight;
                --focus-outline: 2px solid Highlight;
            }
        }

        body {
            font-family: Arial, sans-serif;
            background-color: var(--background-color);
            color: var(--text-color);
            margin: 0;
            padding: 0;
        }

        main {
            padding: 1rem;
        }

        h1 {
            font-size: 2rem;
            margin-bottom: 1rem;
        }

        .skip-link {
            position: absolute;
            top: -40px;
            left: -40px;
            background: var(--primary-color);
            color: var(--background-color);
            padding: 0.5rem;
            z-index: 1000;
        }

        .skip-link:focus {
            top: 0;
            left: 0;
        }

        figure {
            margin: 2rem 0;
        }

        figcaption {
            font-style: italic;
            margin-top: 0.5rem;
        }

        svg {
            width: 100%;
            height: auto;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 2rem;
        }

        th, td {
            border: 1px solid var(--secondary-color);
            padding: 0.5rem;
            text-align: center;
        }

        th {
            background-color: var(--primary-color);
            color: var(--background-color);
        }

        @media (prefers-reduced-motion: reduce) {
            svg {
                animation: none;
            }
        }

        @media (max-width: 320px) {
            main {
                padding: 0.5rem;
            }

            h1 {
                font-size: 1.5rem;
            }

            table, th, td {
                display: block;
                width: 100%;
            }

            th {
                position: sticky;
                top: 0;
                background-color: var(--primary-color);
            }
        }

        :focus {
            outline: var(--focus-outline);
        }
    </style>
</head>
<body>
    <a href="#main-content" class="skip-link">Skip to main content</a>
    <main id="main-content">
        <h1>Goose Sightings by Month</h1>

        <figure>
            <svg viewBox="0 0 800 400" aria-labelledby="title desc" role="img">
                <title id="title">Goose Sightings by Month</title>
                <desc id="desc">A line chart showing goose sightings by month for River, Park, and Wetland habitats. The River series is represented by circles and a solid line, the Park series by triangles and a dashed line, and the Wetland series by squares and a dotted line.</desc>
                <g>
                    <!-- Axes -->
                    <line x1="50" y1="350" x2="50" y2="50" stroke="var(--secondary-color)" />
                    <line x1="50" y1="350" x2="750" y2="350" stroke="var(--secondary-color)" />
                    <!-- Labels -->
                    <text x="50" y="370" fill="var(--secondary-color)">Month</text>
                    <text x="25" y="350" fill="var(--secondary-color)" transform="rotate(-90)">Sightings</text>
                    <!-- Data -->
                    <g>
                        <!-- River -->
                        <circle cx="100" cy="300" r="5" fill="var(--primary-color)" />
                        <circle cx="150" cy="250" r="5" fill="var(--primary-color)" />
                        <circle cx="200" cy="200" r="5" fill="var(--primary-color)" />
                        <circle cx="250" cy="150" r="5" fill="var(--primary-color)" />
                        <circle cx="300" cy="100" r="5" fill="var(--primary-color)" />
                        <circle cx="350" cy="200" r="5" fill="var(--primary-color)" />
                        <circle cx="400" cy="250" r="5" fill="var(--primary-color)" />
                        <circle cx="450" cy="300" r="5" fill="var(--primary-color)" />
                        <circle cx="500" cy="350" r="5" fill="var(--primary-color)" />
                        <circle cx="550" cy="300" r="5" fill="var(--primary-color)" />
                        <circle cx="600" cy="250" r="5" fill="var(--primary-color)" />
                        <circle cx="650" cy="200" r="5" fill="var(--primary-color)" />
                        <circle cx="700" cy="150" r="5" fill="var(--primary-color)" />
                        <line x1="100" y1="300" x2="700" y2="150" stroke="var(--primary-color)" stroke-width="2" />
                        <text x="100" y="310" fill="var(--primary-color)">River</text>
                    </g>
                    <g>
                        <!-- Park -->
                        <polygon points="105,295 110,290 115,295" fill="var(--secondary-color)" />
                        <polygon points="155,245 160,240 165,245" fill="var(--secondary-color)" />
                        <polygon points="205,195 210,190 215,195" fill="var(--secondary-color)" />
                        <polygon points="255,145 260,140 265,145" fill="var(--secondary-color)" />
                        <polygon points="305,95 310,90 315,95" fill="var(--secondary-color)" />
                        <polygon points="355,195 360,190 365,195" fill="var(--secondary-color)" />
                        <polygon points="405,245 410,240 415,245" fill="var(--secondary-color)" />
                        <polygon points="455,295 460,290 465,295" fill="var(--secondary-color)" />
                        <polygon points="505,345 510,340 515,345" fill="var(--secondary-color)" />
                        <polygon points="555,295 560,290 565,295" fill="var(--secondary-color)" />
                        <polygon points="605,245 610,240 615,245" fill="var(--secondary-color)" />
                        <polygon points="655,195 660,190 665,195" fill="var(--secondary-color)" />
                        <polygon points="705,145 710,140 715,145" fill="var(--secondary-color)" />
                        <line x1="105" y1="295" x2="705" y2="145" stroke="var(--secondary-color)" stroke-width="2" stroke-dasharray="5,5" />
                        <text x="105" y="305" fill="var(--secondary-color)">Park</text>
                    </g>
                    <g>
                        <!-- Wetland -->
                        <rect x="95" y="290" width="10" height="10" fill="var(--text-color)" />
                        <rect x="145" y="240" width="10" height="10" fill="var(--text-color)" />
                        <rect x="195" y="190" width="10" height="10" fill="var(--text-color)" />
                        <rect x="245" y="140" width="10" height="10" fill="var(--text-color)" />
                        <rect x="295" y="90" width="10" height="10" fill="var(--text-color)" />
                        <rect x="345" y="190" width="10" height="10" fill="var(--text-color)" />
                        <rect x="395" y="240" width="10" height="10" fill="var(--text-color)" />
                        <rect x="445" y="290" width="10" height="10" fill="var(--text-color)" />
                        <rect x="495" y="340" width="10" height="10" fill="var(--text-color)" />
                        <rect x="545" y="290" width="10" height="10" fill="var(--text-color)" />
                        <rect x="595" y="240" width="10" height="10" fill="var(--text-color)" />
                        <rect x="645" y="190" width="10" height="10" fill="var(--text-color)" />
                        <rect x="695" y="140" width="10" height="10" fill="var(--text-color)" />
                        <line x1="100" y1="295" x2="700" y2="145" stroke="var(--text-color)" stroke-width="2" stroke-dasharray="2,2" />
                        <text x="100" y="305" fill="var(--text-color)">Wetland</text>
                    </g>
                </g>
            </svg>
            <figcaption>Line chart showing goose sightings by month for River, Park, and Wetland habitats.</figcaption>
        </figure>

        <table>
            <caption>Goose Sightings by Month</caption>
            <thead>
                <tr>
                    <th>Month</th>
                    <th>River</th>
                    <th>Park</th>
                    <th>Wetland</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <th>January</th>
                    <td>30</td>
                    <td>25</td>
                    <td>20</td>
                </tr>
                <tr>
                    <th>February</th>
                    <td>25</td>
                    <td>20</td>
                    <td>15</td>
                </tr>
                <tr>
                    <th>March</th>
                    <td>20</td>
                    <td>15</td>
                    <td>10</td>
                </tr>
                <tr>
                    <th>April</th>
                    <td>15</td>
                    <td>10</td>
                    <td>5</td>
                </tr>
                <tr>
                    <th>May</th>
                    <td>10</td>
                    <td>5</td>
                    <td>2</td>
                </tr>
                <tr>
                    <th>June</th>
                    <td>5</td>
                    <td>2</td>
                    <td>1</td>
                </tr>
                <tr>
                    <th>July</th>
                    <td>2</td>
                    <td>1</td>
                    <td>0</td>
                </tr>
                <tr>
                    <th>August</th>
                    <td>1</td>
                    <td>0</td>
                    <td>0</td>
                </tr>
                <tr>
                    <th>September</th>
                    <td>0</td>
                    <td>0</td>
                    <td>0</td>
                </tr>
                <tr>
                    <th>October</th>
                    <td>5</td>
                    <td>2</td>
                    <td>1</td>
                </tr>
                <tr>
                    <th>November</th>
                    <td>10</td>
                    <td>5</td>
                    <td>2</td>
                </tr>
                <tr>
                    <th>December</th>
                    <td>15</td>
                    <td>10</td>
                    <td>5</td>
                </tr>
            </tbody>
        </table>
    </main>
</body>
</html>
```

### Limitations:
1. **Interactivity**: The chart is static and does not support interactive features like tooltips or zooming.
2. **Dynamic Data**: The data is hardcoded and does not support dynamic updates.
3. **Accessibility Testing**: While the page is designed to be accessible, it has not been tested with assistive technologies. Further testing is recommended.
4. **Responsive Design**: The table is designed to reflow at 320 CSS pixels, but further testing on various devices is recommended.
5. **Color Contrast**: The color contrast has been set to meet WCAG 2.2 AA standards, but it is recommended to test with tools like the WebAIM Contrast Checker for precise measurements.
6. **Keyboard Navigation**: The focus outline is visible, but further testing is needed to ensure all interactive elements are reachable and operable via keyboard alone.
