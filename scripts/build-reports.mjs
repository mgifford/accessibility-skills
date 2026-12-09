#!/usr/bin/env node
// Build the static evaluation report site from reports/models.json.
// No framework, no client-side JavaScript, no network.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(path.join(repoRoot, 'reports/models.json'), 'utf8'));
const outDir = path.join(repoRoot, 'reports/site');
const repoBase = 'https://github.com/mgifford/accessibility-skills/blob/main/';

const escape = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

const evidenceLink = (pathName, label = pathName) => `<a href="${repoBase}${pathName}">${escape(label)}</a>`;

const modelRows = data.models.map((model) => `
  <tr>
    <th scope="row"><code>${escape(model.id)}</code><br><span class="model-name">${escape(model.name)}</span></th>
    <td>${escape(model.provider)}</td>
    <td>${escape(model.harness)}</td>
    <td><time datetime="${escape(model.firstTested)}">${escape(model.firstTested)}</time></td>
    <td><time datetime="${escape(model.lastTested)}">${escape(model.lastTested)}</time></td>
    <td><span class="badge">${escape(model.status)}</span></td>
    <td>${escape(model.note)} ${model.evidence.map((item) => evidenceLink(item, 'Evidence')).join(' ')}</td>
  </tr>`).join('');

const runRows = data.runs.map((run) => `
  <tr>
    <td><time datetime="${escape(run.date)}">${escape(run.date)}</time></td>
    <td><code>${escape(run.model)}</code></td>
    <td>${escape(run.case)}</td>
    <td>${escape(run.conditions)}</td>
    <td>${escape(run.samples)}</td>
    <td>${escape(run.result)}</td>
    <td><span class="badge">${escape(run.kind)}</span> ${evidenceLink(run.evidence, 'Record')}</td>
  </tr>`).join('');

const externalRows = data.externalBenchmarks.map((benchmark) => `
  <li><a href="${escape(benchmark.url)}">${escape(benchmark.name)}</a> — ${escape(benchmark.note)}</li>`).join('');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(data.title)}</title>
<meta name="description" content="${escape(data.description)}">
<style>
  :root {
    color-scheme: light dark;
    --page: #ffffff;
    --text: #1b1f23;
    --muted: #505a5f;
    --link: #0b5cad;
    --visited: #4c2c92;
    --border: #b1b4b6;
    --surface: #f3f2f1;
    --accent: #0b5cad;
    --accent-text: #ffffff;
    --focus: #ffdd00;
    --focus-edge: #0b0c0c;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --page: #0b0c0c;
      --text: #f3f2f1;
      --muted: #b1b4b6;
      --link: #8ab4f8;
      --visited: #d0bfff;
      --border: #6f777b;
      --surface: #1f1f1f;
      --accent: #8ab4f8;
      --accent-text: #0b0c0c;
      --focus: #ffdd00;
      --focus-edge: #ffffff;
    }
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--page);
    color: var(--text);
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
    line-height: 1.55;
  }
  .skip-link {
    position: absolute;
    inset-block-start: -100px;
    inset-inline-start: 0.5rem;
    z-index: 10;
    padding: 0.5rem 0.75rem;
    background: var(--focus);
    color: #0b0c0c;
    font-weight: 700;
  }
  .skip-link:focus { inset-block-start: 0.5rem; }
  :focus-visible {
    outline: 3px solid var(--focus);
    outline-offset: 2px;
    box-shadow: 0 0 0 6px var(--focus-edge);
  }
  .page { inline-size: min(100% - 2rem, 72rem); margin-inline: auto; padding-block: 2rem 4rem; }
  .site-header { border-block-end: 1px solid var(--border); padding-block-end: 1.5rem; margin-block-end: 2rem; }
  .kicker { margin: 0; color: var(--muted); font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
  h1 { margin-block: 0.5rem; font-size: clamp(2rem, 5vw, 3rem); line-height: 1.15; }
  h2 { margin-block: 2.5rem 0.75rem; font-size: 1.5rem; line-height: 1.2; }
  h3 { margin-block: 0; font-size: 1.1rem; }
  p { max-inline-size: 72ch; }
  a { color: var(--link); text-underline-offset: 0.15em; }
  a:visited { color: var(--visited); }
  .lede { font-size: 1.15rem; }
  .updated { color: var(--muted); }
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 1rem; }
  .report-card {
    padding: 1rem;
    border: 2px solid var(--border);
    background: var(--surface);
  }
  .report-card p { margin-block: 0.5rem 0; }
  .status-label { font-weight: 700; }
  .table-wrap { max-inline-size: 100%; overflow-x: auto; border: 1px solid var(--border); }
  table { inline-size: 100%; border-collapse: collapse; min-inline-size: 46rem; }
  caption { text-align: start; padding: 0.75rem; font-weight: 700; }
  th, td { padding: 0.6rem 0.75rem; border-block-end: 1px solid var(--border); text-align: start; vertical-align: top; }
  thead th { background: var(--surface); }
  tbody tr:last-child th, tbody tr:last-child td { border-block-end: 0; }
  code { overflow-wrap: anywhere; }
  .model-name { display: inline-block; margin-block-start: 0.25rem; color: var(--muted); }
  .badge { display: inline-block; padding: 0.05rem 0.45rem; border: 1px solid currentColor; font-size: 0.85em; font-weight: 700; }
  .warning { border-inline-start: 0.5rem solid var(--accent); padding: 1rem 1.25rem; background: var(--surface); }
  .footer { margin-block-start: 3rem; border-block-start: 1px solid var(--border); padding-block-start: 1rem; color: var(--muted); }
  @media (forced-colors: active) {
    .report-card, .table-wrap, .warning { border: 2px solid CanvasText; }
    :focus-visible { outline: 3px solid Highlight; box-shadow: none; }
  }
</style>
</head>
<body>
<a class="skip-link" href="#main">Skip to main content</a>
<div class="page">
  <header class="site-header">
    <p class="kicker">accessibility-skills</p>
    <h1>${escape(data.title)}</h1>
    <p class="lede">${escape(data.description)}</p>
    <p class="updated">Updated <time datetime="${escape(data.updated)}">${escape(data.updated)}</time>. Maintained with the evaluation corpus in this repository.</p>
  </header>

  <main id="main">
    <section aria-labelledby="prove">
      <h2 id="prove">What the evidence supports</h2>
      <div class="cards">
        <article class="report-card">
          <p class="status-label">Demonstrated: the checks work</p>
          <h3>Reference fixtures and failure detection</h3>
          <p>The confirmation-page reference passes 14/14 rendered checks; the chart reference passes 19/19. The goose baseline reproduces both named defects; the surgical patch passes 6/6 and preserves unrelated structure. A missing selector is recorded as a failure, not a crash.</p>
        </article>
        <article class="report-card">
          <p class="status-label">Observed: a repair signal</p>
          <h3>Two named defects, four models</h3>
          <p>Every tested condition-D model repaired the two goose defects 3/3; the 8B control was 2/3. The case is now a ceiling and does not distinguish models. That is a finding, not a skill effect.</p>
        </article>
        <article class="report-card">
          <p class="status-label">Not yet working: page generation</p>
          <h3>Generation separates the models</h3>
          <p>Confirmation generation tied at 11/14 across four open models. Chart generation separated them at 12/19, 16/19 and 17/19; Qwen returned no response. The common failures were target size, contrast, dark-mode completeness and reflow.</p>
        </article>
      </div>
    </section>

    <section aria-labelledby="models">
      <h2 id="models">Models tested</h2>
      <div class="table-wrap" tabindex="0" role="region" aria-label="Models tested, with first and last test dates">
        <table>
          <caption>Models, harnesses, first and last test dates, and evidence status</caption>
          <thead>
            <tr>
              <th scope="col">Model</th>
              <th scope="col">Provider</th>
              <th scope="col">Harness</th>
              <th scope="col">First tested</th>
              <th scope="col">Last tested</th>
              <th scope="col">Status</th>
              <th scope="col">Note and evidence</th>
            </tr>
          </thead>
          <tbody>${modelRows}
          </tbody>
        </table>
      </div>
    </section>

    <section aria-labelledby="runs">
      <h2 id="runs">Recorded runs</h2>
      <div class="table-wrap" tabindex="0" role="region" aria-label="Recorded evaluation runs">
        <table>
          <caption>Runs recorded in this repository; one sample per condition unless stated</caption>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Model</th>
              <th scope="col">Case</th>
              <th scope="col">Conditions</th>
              <th scope="col">Samples</th>
              <th scope="col">Result</th>
              <th scope="col">Record</th>
            </tr>
          </thead>
          <tbody>${runRows}
          </tbody>
        </table>
      </div>
    </section>

    <section aria-labelledby="not-established">
      <h2 id="not-established">What is not established</h2>
      <div class="warning">
        <ul>
          <li>No statistically meaningful skill effect: one sample per condition.</li>
          <li>No model ranking: different tasks, harnesses, models and dates.</li>
          <li>No WCAG conformance: Chromium, Playwright and axe cover a subset.</li>
          <li>No assistive-technology evidence: screen-reader, speech and switch testing remain outstanding.</li>
          <li>No full cost accounting: token and API usage were not captured in the page-level smoke.</li>
        </ul>
      </div>
    </section>

    <section aria-labelledby="cross-package">
      <h2 id="cross-package">Cross-package comparison</h2>
      <p>The build, review and retrofit tracks are defined. A valid 18-call review pilot found no condition detecting both planted defects, and every condition reported findings on the clean page. Zivtech was run as its single-shot critic lane, not its full Claude Code workflow, so this is not a ranking. A fair comparison still needs native invocation and human precision review; see ${evidenceLink('reports/cross-package-evaluation.md', 'the cross-package design')}, ${evidenceLink('reports/packages.json', 'the package inventory')} and ${evidenceLink('docs/NATIVE_WORKFLOW_EVALUATION.md', 'the native execution design')}.</p>
    </section>

    <section aria-labelledby="method">
      <h2 id="method">Method and limits</h2>
      <p>Start with ${evidenceLink('docs/EVALUATING_AGENT_ACCESSIBILITY.md', 'the evaluation guide')} and ${evidenceLink('docs/PAGE_EVALS.md', 'the page-level workflow')}. The eval prompts and reference fixtures live in ${evidenceLink('evals/README.md', 'evals/')}; the raw Cloudflare outputs are in ${evidenceLink('evals/page-level/results/cloudflare-2026-12-09/README.md', 'the smoke record')}.</p>
      <p>External benchmark, not run here:</p>
      <ul>${externalRows}</ul>
    </section>
  </main>

  <footer class="footer">
    <p>Maintained in <a href="https://github.com/mgifford/accessibility-skills">mgifford/accessibility-skills</a>. This page is static HTML with no JavaScript, tracking, or remote assets.</p>
  </footer>
</div>
</body>
</html>
`;

mkdirSync(outDir, { recursive: true });
writeFileSync(path.join(outDir, 'index.html'), html);
console.log('Wrote reports/site/index.html');
