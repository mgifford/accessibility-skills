#!/usr/bin/env node
// Build the static evaluation report site from reports/models.json.
// No framework, no client-side JavaScript, no network.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(path.join(repoRoot, 'reports/models.json'), 'utf8'));
const outDir = path.join(repoRoot, 'reports/site');
const repoBase = 'https://github.com/mgifford/accessibility-skills/blob/main/';
const coveragePath = path.join(repoRoot, 'evals/engineering/coverage.json');
const profilePath = path.join(repoRoot, 'evals/engineering/profiles/live-deepseek-flash-2026-12-10.json');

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
    <td>${escape(run.result)}${run.reassessed ? `<br><span class="model-name">Revised: ${escape(run.reassessed)}</span>` : ''}</td>
    <td><span class="badge">${escape(run.kind)}</span> ${run.evidenceStatus ? `<span class="badge">${escape(run.evidenceStatus)}</span> ` : ''}${evidenceLink(run.evidence, 'Record')}</td>
  </tr>`).join('');

const externalRows = data.externalBenchmarks.map((benchmark) => `
  <li><a href="${escape(benchmark.url)}">${escape(benchmark.name)}</a> — ${escape(benchmark.note)}</li>`).join('');

const reviewSummaryPath = path.join(
  repoRoot,
  'evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/summary.json',
);
let reviewSummary = null;
try {
  reviewSummary = JSON.parse(readFileSync(reviewSummaryPath, 'utf8'));
} catch {
  reviewSummary = null;
}

const adjudicationStatusPath = path.join(
  repoRoot,
  'evals/review/adjudications/2026-12-09-v2/status.json',
);
let adjudicationStatus = null;
try {
  adjudicationStatus = JSON.parse(readFileSync(adjudicationStatusPath, 'utf8'));
} catch {
  adjudicationStatus = null;
}

const adjudicationNote = adjudicationStatus
  ? (adjudicationStatus.fullyResolved
    ? '<li>Human adjudication is complete for the review queue; the decisions remain subject to review.</li>'
    : (adjudicationStatus.humanReviewed
      ? `<li>Human decisions are recorded for all ${adjudicationStatus.queueSize} findings, but ${adjudicationStatus.unresolvedDecisions} still require rendered verification or professional judgment.</li>`
      : `<li>Human adjudication is incomplete: ${adjudicationStatus.reviewed} of ${adjudicationStatus.queueSize} findings reviewed; ${adjudicationStatus.pendingCounts?.critical ?? 0} critical and ${adjudicationStatus.pendingCounts?.blocking ?? 0} blocking findings are still pending.</li>`))
  : '<li>No human adjudication record is available in this build.</li>';

const adjudicationBlock = adjudicationStatus
  ? `<div class="warning">
        <p><strong>Human adjudication: ${adjudicationStatus.reviewed} of ${adjudicationStatus.queueSize} findings reviewed.</strong> ${adjudicationStatus.fullyResolved
    ? 'The queue is human-reviewed and no open questions remain. The decisions remain subject to review.'
    : (adjudicationStatus.humanReviewed
      ? 'Human decisions are recorded, but some findings still require evidence or judgment. Precision is not computed.'
      : 'This is not a human-reviewed result. Precision is not computed.')}</p>
        <p>Pending by priority: ${adjudicationStatus.pendingCounts?.critical ?? 0} critical, ${adjudicationStatus.pendingCounts?.blocking ?? 0} blocking, ${adjudicationStatus.pendingCounts?.high ?? 0} high, ${adjudicationStatus.pendingCounts?.normal ?? 0} normal.</p>
        <p><a href="${repoBase}evals/review/adjudications/2026-12-09-v2/queue.md">Review queue</a> · <a href="${repoBase}evals/review/adjudications/2026-12-09-v2/status.md">Current status</a> · <a href="${repoBase}evals/review/ADJUDICATION.md">Adjudication method</a></p>
      </div>`
  : '';

const conditionLabels = {
  control: 'Control',
  ours: 'This repository',
  'zivtech-single-shot': 'Zivtech single-shot',
};

const reviewConditionRows = reviewSummary
  ? reviewSummary.aggregates.byCondition.map((item) => `
    <tr>
      <th scope="row">${escape(conditionLabels[item.condition] ?? item.condition)}</th>
      <td>${item.samples}</td>
      <td>${item.originalDetectedMean ?? 'n/a'}</td>
      <td>${item.headingIdentified}/${item.samples}</td>
      <td>${item.hiddenIdentified}/${item.samples}</td>
      <td>${item.headingDiagnosed}/${item.samples}</td>
      <td>${item.hiddenDiagnosed}/${item.samples}</td>
    </tr>`).join('')
  : '<tr><td colspan="7">No reassessment record available.</td></tr>';

const reviewSection = `
    <section aria-labelledby="review-reassessment">
      <h2 id="review-reassessment">Review pilot: corrected reassessment</h2>
      <div class="warning">
        <p><strong>AI-assisted preliminary reassessment.</strong> The original 18 raw responses and automatic scores are preserved. The revised classification has not completed independent human adjudication. This is not a package ranking.</p>
      </div>
      ${adjudicationBlock}
      <p>The original automatic scores searched every field of every finding for keywords. They missed correct diagnoses that used different wording and credited a response whose repair kept the <code>biscuit</code> error. The corrected scorer assesses location, diagnosis, root cause, applicability, standards mapping, evidence, user impact, repair and regression risk separately.</p>
      ${reviewSummary ? `<div class="table-wrap" tabindex="0" role="region" aria-label="Review reassessment by condition">
        <table>
          <caption>Deliberately defective fixture: original detection compared with revised identification and diagnosis. Counts are per sample, not a composite score.</caption>
          <thead>
            <tr>
              <th scope="col">Condition</th>
              <th scope="col">Samples</th>
              <th scope="col">Original detected mean (out of 2)</th>
              <th scope="col">Heading identified</th>
              <th scope="col">Hidden text identified</th>
              <th scope="col">Heading fully diagnosed</th>
              <th scope="col">Hidden text fully diagnosed</th>
            </tr>
          </thead>
          <tbody>${reviewConditionRows}
          </tbody>
        </table>
      </div>
      <p>The corrected reading does not support the original statement that no condition found both planted defects. The control condition identified both families in three of three samples, but only one sample fully diagnosed both. The <code>defective-ours-2</code> response still identifies the generic Change link, but its proposed repair says “Change your biscuit preference” and keeps the semantic error, so it receives no repair credit.</p>
      <p>On the clean fixture, ${reviewSummary.aggregates.clean.findings ?? 0} findings were classified as ${reviewSummary.aggregates.clean.contradictedClaims ?? 0} contradicted, misleading, or not-applicable claims, ${reviewSummary.aggregates.clean.functionalConcerns ?? 0} functional concern, ${reviewSummary.aggregates.clean.enhancements ?? 0} enhancement misclassified as an AA failure, and ${reviewSummary.aggregates.clean.pendingRenderedVerification ?? 0} findings still needing rendered verification. Zero were left unclassified. The fixture is axe-clean but not fully accessible: its Change links target <code>#main</code> and its form is a placeholder.</p>
      <p>Read the <a href="${repoBase}evals/review/results/cloudflare-2026-12-09/reassessments/2026-12-09-v2/README.md">full reassessment</a>, the <a href="${repoBase}evals/review/results/cloudflare-2026-12-09/README.md">original pilot record</a>, and the <a href="${repoBase}evals/review/README.md">review methodology</a>. No new model inference was performed for this reassessment.</p>` : '<p>No reassessment record is available in this build.</p>'}
    </section>
`;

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

${reviewSection}

    <section aria-labelledby="engineering-eval">
      <h2 id="engineering-eval">Engineering evaluation (in development)</h2>
      <p>The repository is adding realistic development scenarios, versioned evaluation contracts and expectation coverage. The first two scenarios are a theme-aware community website and a dynamic multi-part household form. Their prompts do not name accessibility requirements; the contracts hold the evaluation criteria separately.</p>
      <div class="warning">
        <p><strong>Live evidence is five exploratory runs</strong> (theme baseline 21 passed, 0 failed, 3 not tested; theme guided 20 passed, 0 failed, 3 not tested, 1 inconclusive; form baseline 20 passed, 0 failed, 4 not tested; form guided 20 passed then 18 passed on repeat, 0 failed, 4–5 not tested) and one release-readiness review. The first form guided comparison showed 1 improved and 1 lost-evidence requirement; the repeat showed no improvement and 2 lost-evidence items. The theme comparison showed no improvement and one lost-evidence item. There is one run per condition plus one repeat, and no statistical comparison. Coverage and contract validation are not evidence of implementation quality.</p>
      </div>
      <p>Read the <a href="${repoBase}docs/ENGINEERING_EVALUATION_FRAMEWORK.md">engineering evaluation framework</a>, the <a href="${repoBase}evals/engineering/README.md">scenario and contract layer</a>, the <a href="coverage.html">expectation coverage report</a>, the <a href="profiles.html">model capability profile</a>, the <a href="${repoBase}docs/ENGINEERING_EVIDENCE_EXCHANGE.md">evidence exchange notes</a>, and the project-specific manual guides for the <a href="${repoBase}evals/engineering/manual/theme-aware-website.md">theme website</a> and <a href="${repoBase}evals/engineering/manual/dynamic-form.md">dynamic form</a>.</p>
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
          ${adjudicationNote}
          <li>No native zivtech workflow run: its review result is the single-shot critic lane.</li>
        </ul>
      </div>
    </section>

    <section aria-labelledby="cross-package">
      <h2 id="cross-package">Cross-package comparison</h2>
      <p>The build, review and retrofit tracks are defined. The 18-call review pilot has a corrected reassessment: the original automatic scores are preserved, but they are not the current reading. The control condition identified both planted families in all three samples, although only one sample fully diagnosed both. Zivtech was run as its single-shot critic lane, not its full Claude Code workflow, so this is not a ranking. A fair comparison still needs native invocation and human adjudication; see ${evidenceLink('reports/cross-package-evaluation.md', 'the cross-package design')}, ${evidenceLink('reports/packages.json', 'the package inventory')} and ${evidenceLink('docs/NATIVE_WORKFLOW_EVALUATION.md', 'the native execution design')}.</p>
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
// Generate a standalone, accessible coverage page from the machine-readable
// coverage map. No client JavaScript and no duplicate hand-maintained table.
let coveragePage = null;
try {
  const coverage = JSON.parse(readFileSync(coveragePath, 'utf8'));
  const style = /<style>\n?([\s\S]*?)<\/style>/i.exec(html)?.[1] ?? '';
  const rows = Object.entries(coverage.expectations).map(([id, entry]) => `
    <tr>
      <th scope="row"><code>${escape(id)}</code></th>
      <td>${escape(entry.level)}</td>
      <td>${escape(entry.defaultAssessment)}</td>
      <td>${escape(entry.scenarios.join(', ') || 'none')}</td>
      <td>${escape(entry.coverage)}</td>
    </tr>`).join('');
  const uncovered = coverage.summary.uncovered.length
    ? `<ul>${coverage.summary.uncovered.map((id) => `<li><code>${escape(id)}</code></li>`).join('')}</ul>`
    : '<p>None.</p>';
  const manual = coverage.summary.manualRequired.length
    ? `<ul>${coverage.summary.manualRequired.map((id) => `<li><code>${escape(id)}</code></li>`).join('')}</ul>`
    : '<p>None.</p>';
  coveragePage = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Accessibility expectation coverage</title>
  <style>${style}</style>
</head>
<body>
<a class="skip-link" href="#main">Skip to main content</a>
<div class="page">
  <header class="site-header">
    <p class="kicker">accessibility-skills</p>
    <h1>Accessibility expectation coverage</h1>
    <p class="lede">Which expectations the two scenario contracts cover, and which remain gaps. Coverage is not evidence of successful implementation.</p>
    <p class="updated">Generated from <code>evals/engineering/coverage.json</code>. <a href="index.html">Back to the report site</a>.</p>
  </header>
  <main id="main">
    <section aria-labelledby="summary">
      <h2 id="summary">Summary</h2>
      <div class="cards">
        <article class="report-card"><p class="status-label">Expectations</p><h3>${coverage.summary.expectations}</h3><p>Defined in the registry.</p></article>
        <article class="report-card"><p class="status-label">Covered</p><h3>${coverage.summary.covered}</h3><p>At least one scenario contract.</p></article>
        <article class="report-card"><p class="status-label">Multiple scenarios</p><h3>${coverage.summary.multipleScenarios.length}</h3><p>Covered by more than one scenario.</p></article>
        <article class="report-card"><p class="status-label">Uncovered</p><h3>${coverage.summary.uncovered.length}</h3><p>No scenario contract yet.</p></article>
      </div>
    </section>
    <section aria-labelledby="table">
      <h2 id="table">Expectation map</h2>
      <div class="table-wrap" tabindex="0" role="region" aria-label="Expectation coverage table">
        <table>
          <caption>Expectation, level, default assessment, scenarios and coverage status</caption>
          <thead><tr><th scope="col">Expectation</th><th scope="col">Level</th><th scope="col">Default assessment</th><th scope="col">Scenarios</th><th scope="col">Coverage</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>
    <section aria-labelledby="uncovered">
      <h2 id="uncovered">Uncovered expectations</h2>
      ${uncovered}
    </section>
    <section aria-labelledby="manual">
      <h2 id="manual">Manual or mixed assessment</h2>
      <p>These expectations need human judgement, assistive-technology testing or a project-specific procedure even when automated evidence exists.</p>
      ${manual}
    </section>
    <section aria-labelledby="limits">
      <h2 id="limits">Limits</h2>
      <div class="warning"><p>Coverage is not implementation evidence. A covered expectation may have no passing run, and a passing assertion may not measure what the expectation means.</p></div>
    </section>
  </main>
  <footer class="footer"><p>Maintained in <a href="https://github.com/mgifford/accessibility-skills">mgifford/accessibility-skills</a>. Static HTML with no JavaScript.</p></footer>
</div>
</body>
</html>`;
  writeFileSync(path.join(outDir, 'coverage.html'), coveragePage);
  // Model capability profile page. No aggregate score and no ranking.
  if (existsSync(profilePath)) {
    const profile = JSON.parse(readFileSync(profilePath, 'utf8'));
    const style = /<style>\n?([\s\S]*?)<\/style>/i.exec(html)?.[1] ?? '';
    const rows = (profile.capabilities ?? []).map((item) => `
      <tr>
        <th scope="row"><code>${escape(item.id)}</code></th>
        <td>${escape(item.condition)}</td>
        <td>${item.passed}</td>
        <td>${item.failed}</td>
        <td>${item.notTested}</td>
        <td>${item.inconclusive}</td>
        <td>${escape(item.evidenceStatus)}</td>
      </tr>`).join('');
    const profileHtml = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Model capability profile</title><style>${style}</style></head>
<body>
<a class="skip-link" href="#main">Skip to main content</a>
<div class="page">
  <header class="site-header">
    <p class="kicker">accessibility-skills</p>
    <h1>Model capability profile</h1>
    <p class="lede">One exploratory evaluation, reported as counts and limitations. This is not a ranking and has no aggregate accessibility score.</p>
    <p class="updated"><a href="index.html">Back to the report site</a> · <a href="coverage.html">Expectation coverage</a></p>
  </header>
  <main id="main">
    <section aria-labelledby="provenance">
      <h2 id="provenance">Provenance</h2>
      <dl>
        <dt>Model</dt><dd><code>${escape(profile.model?.id ?? 'not recorded')}</code> (${escape(profile.model?.version ?? 'version not pinned')})</dd>
        <dt>Harness</dt><dd>${escape(profile.harness?.name ?? 'not recorded')} ${escape(profile.harness?.version ?? '')}</dd>
        <dt>Methodology</dt><dd>${escape(profile.methodologyVersion)}</dd>
        <dt>Evaluated</dt><dd>${escape(profile.evaluatedAt)}</dd>
      </dl>
    </section>
    <section aria-labelledby="table">
      <h2 id="table">Capability counts</h2>
      <div class="table-wrap" tabindex="0" role="region" aria-label="Model capability counts">
        <table>
          <caption>Counts per capability and condition. Not-tested is not a pass. No aggregate score.</caption>
          <thead><tr><th scope="col">Capability</th><th scope="col">Condition</th><th scope="col">Passed</th><th scope="col">Failed</th><th scope="col">Not tested</th><th scope="col">Inconclusive</th><th scope="col">Evidence status</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>
    <section aria-labelledby="limits">
      <h2 id="limits">Limits</h2>
      <div class="warning"><ul>${(profile.limitations ?? []).map((item) => `<li>${escape(item)}</li>`).join('')}</ul></div>
    </section>
  </main>
  <footer class="footer"><p>Maintained in <a href="https://github.com/mgifford/accessibility-skills">mgifford/accessibility-skills</a>. Static HTML with no JavaScript.</p></footer>
</div>
</body></html>`;
    writeFileSync(path.join(outDir, 'profiles.html'), profileHtml);
  }

} catch {
  coveragePage = null;
}

console.log('Wrote reports/site/index.html');
