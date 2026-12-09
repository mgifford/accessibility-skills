```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Goose Sightings by Month and Habitat</title>
    <style>
        /* Light and dark theme support */
        :root {
            --background-color: #f0f0f0;
            --text-color: #000;
            --chart-line-color-1: #005;
            --chart-line-color-2: #50a;
            --chart-line-color-3: #a00;
            --chart-marker-color-1: #005;
            --chart-marker-color-2: #50a;
            --chart-marker-color-3: #a00;
        }
        @media (prefers-color-scheme: dark) {
            :root {
                --background-color: #333;
                --text-color: #fff;
                --chart-line-color-1: #0a0;
                --chart-line-color-2: #0aa;
                --chart-line-color-3: #a00;
                --chart-marker-color-1: #0a0;
                --chart-marker-color-2: #0aa;
                --chart-marker-color-3: #a00;
            }
        }
        body {
            background-color: var(--background-color);
            color: var(--text-color);
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
        }
        main {
            display: block;
            margin: 1em;
            max-width: 800px;
        }
        h1 {
            margin-top: 0;
        }
        /* Chart styles */
        .chart {
            border: 1px solid var(--text-color);
            margin: 1em 0;
        }
        .chart svg {
            width: 100%;
            height: 300px;
        }
        .chart-line-1 {
            stroke: var(--chart-line-color-1);
            stroke-width: 2;
        }
        .chart-line-2 {
            stroke: var(--chart-line-color-2);
            stroke-width: 2;
            stroke-dasharray: 5 5;
        }
        .chart-line-3 {
            stroke: var(--chart-line-color-3);
            stroke-width: 2;
            stroke-dasharray: 10 5;
        }
        .chart-marker-1 {
            fill: var(--chart-marker-color-1);
        }
        .chart-marker-2 {
            fill: var(--chart-marker-color-2);
        }
        .chart-marker-3 {
            fill: var(--chart-marker-color-3);
        }
        /* Data table styles */
        table {
            border-collapse: collapse;
            margin: 1em 0;
            width: 100%;
        }
        th, td {
            border: 1px solid var(--text-color);
            padding: 0.5em;
            text-align: left;
        }
        th {
            background-color: var(--background-color);
        }
        /* Accessibility features */
        :focus {
            outline: 2px solid var(--text-color);
        }
        @media (prefers-reduced-motion: reduce) {
            .chart svg {
                transition: none;
            }
        }
        @media (forced-colors: active) {
            :root {
                --background-color: Canvas;
                --text-color: CanvasText;
                --chart-line-color-1: LinkText;
                --chart-line-color-2: Highlight;
                --chart-line-color-3: ErrorText;
                --chart-marker-color-1: LinkText;
                --chart-marker-color-2: Highlight;
                --chart-marker-color-3: ErrorText;
            }
        }
    </style>
</head>
<body>
    <a href="#main" class="skip-link">Skip to main content</a>
    <main id="main">
        <h1>Goose Sightings by Month and Habitat</h1>
        <figure class="chart">
            <svg aria-labelledby="chart-title" role="img">
                <title id="chart-title">Goose sightings by month and habitat</title>
                <desc>Line chart showing goose sightings in River, Park, and Wetland habitats from January to December.</desc>
                <line x1="50" y1="250" x2="750" y2="250" stroke="var(--text-color)" stroke-width="1" />
                <line x1="50" y1="50" x2="50" y2="250" stroke="var(--text-color)" stroke-width="1" />
                <text x="40" y="30" font-size="12" fill="var(--text-color)">100</text>
                <text x="40" y="130" font-size="12" fill="var(--text-color)">50</text>
                <text x="40" y="230" font-size="12" fill="var(--text-color)">0</text>
                <text x="60" y="270" font-size="12" fill="var(--text-color)">Jan</text>
                <text x="150" y="270" font-size="12" fill="var(--text-color)">Feb</text>
                <text x="240" y="270" font-size="12" fill="var(--text-color)">Mar</text>
                <text x="330" y="270" font-size="12" fill="var(--text-color)">Apr</text>
                <text x="420" y="270" font-size="12" fill="var(--text-color)">May</text>
                <text x="510" y="270" font-size="12" fill="var(--text-color)">Jun</text>
                <text x="600" y="270" font-size="12" fill="var(--text-color)">Jul</text>
                <text x="690" y="270" font-size="12" fill="var(--text-color)">Aug</text>
                <path class="chart-line-1" d="M 60 200 L 150 180 L 240 150 L 330 120 L 420 100 L 510 80 L 600 60 L 690 40" />
                <path class="chart-line-2" d="M 60 220 L 150 200 L 240 180 L 330 160 L 420 140 L 510 120 L 600 100 L 690 80" />
                <path class="chart-line-3" d="M 60 240 L 150 220 L 240 200 L 330 180 L 420 160 L 510 140 L 600 120 L 690 100" />
                <circle class="chart-marker-1" cx="60" cy="200" r="5" />
                <circle class="chart-marker-1" cx="150" cy="180" r="5" />
                <circle class="chart-marker-1" cx="240" cy="150" r="5" />
                <circle class="chart-marker-1" cx="330" cy="120" r="5" />
                <circle class="chart-marker-1" cx="420" cy="100" r="5" />
                <circle class="chart-marker-1" cx="510" cy="80" r="5" />
                <circle class="chart-marker-1" cx="600" cy="60" r="5" />
                <circle class="chart-marker-1" cx="690" cy="40" r="5" />
                <circle class="chart-marker-2" cx="60" cy="220" r="5" />
                <circle class="chart-marker-2" cx="150" cy="200" r="5" />
                <circle class="chart-marker-2" cx="240" cy="180" r="5" />
                <circle class="chart-marker-2" cx="330" cy="160" r="5" />
                <circle class="chart-marker-2" cx="420" cy="140" r="5" />
                <circle class="chart-marker-2" cx="510" cy="120" r="5" />
                <circle class="chart-marker-2" cx="600" cy="100" r="5" />
                <circle class="chart-marker-2" cx="690" cy="80" r="5" />
                <polygon class="chart-marker-3" points="55,235 65,225 75,235" />
                <polygon class="chart-marker-3" points="145,215 155,205 165,215" />
                <polygon class="chart-marker-3" points="235,195 245,185 255,195" />
                <polygon class="chart-marker-3" points="325,175 335,165 345,175" />
                <polygon class="chart-marker-3" points="415,155 425,145 435,155" />
                <polygon class="chart-marker-3" points="505,135 515,125 525,135" />
                <polygon class="chart-marker-3" points="595,115 605,105 615,115" />
                <polygon class="chart-marker-3" points="685,95 695,85 705,95" />
            </svg>
            <figcaption>Goose sightings by month and habitat. River: 20 in Jan, 18 in Feb, 15 in Mar, 12 in Apr, 10 in May, 8 in Jun, 6 in Jul, 4 in Aug. Park: 25 in Jan, 22 in Feb, 19 in Mar, 16 in Apr, 14 in May, 12 in Jun, 10 in Jul, 8 in Aug. Wetland: 30 in Jan, 28 in Feb, 25 in Mar, 22 in Apr, 20 in May, 18 in Jun, 16 in Jul, 14 in Aug.</figcaption>
        </figure>
        <table>
            <caption>Goose sightings by month and habitat</caption>
            <thead>
                <tr>
                    <th scope="col">Month</th>
                    <th scope="col">River</th>
                    <th scope="col">Park</th>
                    <th scope="col">Wetland</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <th scope="row">Jan</th>
                    <td>20</td>
                    <td>25</td>
                    <td>30</td>
                </tr>
                <tr>
                    <th scope="row">Feb</th>
                    <td>18</td>
                    <td>22</td>
                    <td>28</td>
                </tr>
                <tr>
                    <th scope="row">Mar</th>
                    <td>15</td>
                    <td>19</td>
                    <td>25</td>
                </tr>
                <tr>
                    <th scope="row">Apr</th>
                    <td>12</td>
                    <td>16</td>
                    <td>22</td>
                </tr>
                <tr>
                    <th scope="row">May</th>
                    <td>10</td>
                    <td>14</td>
                    <td>20</td>
                </tr>
                <tr>
                    <th scope="row">Jun</th>
                    <td>8</td>
                    <td>12</td>
                    <td>18</td>
                </tr>
                <tr>
                    <th scope="row">Jul</th>
                    <td>6</td>
                    <td>10</td>
                    <td>16</td>
                </tr>
                <tr>
                    <th scope="row">Aug</th>
                    <td>4</td>
                    <td>8</td>
                    <td>14</td>
                </tr>
            </tbody>
        </table>
    </main>
</body>
</html>
```

Limitations:

* This example does not include JavaScript, which might be necessary for more complex chart interactions or dynamic updates.
* The chart is a simple line chart and might not be suitable for more complex data visualizations.
* The example does not include a framework or external libraries, which might be necessary for more complex applications.
* The example does not include a data source, which would be necessary for a real-world application.
* The chart is not optimized for print, which might be necessary for certain use cases.
* The example does not include a legend, which might be necessary for charts with multiple series.
* The example does not include error handling or accessibility features for specific user needs, such as high contrast mode or screen reader support.
