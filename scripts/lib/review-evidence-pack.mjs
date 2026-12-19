// Build a reviewable evidence pack for one finding.
//
// The pack shows the current source, the matching CSS, the browser's
// accessibility tree, rendered focus measurements and screenshots, and the
// response's proposed repair. It never decides the finding.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseReviewResponse } from './review-response.mjs';
import { getObservationLevel } from './evidence-levels.mjs';

function fence(language, value) {
  return `\`\`\`${language}\n${String(value ?? '').replace(/\n+$/, '')}\n\`\`\``;
}

function inlineCode(value) {
  return `\`${String(value ?? '').replaceAll('`', '\\`')}\``;
}

function styleTable(focus) {
  if (!focus || focus.status !== 'measured') return '_Not measured._';
  const rows = [
    ['Light', focus.light],
    ['Dark', focus.dark],
  ];
  return [
    '| Scheme | Element | Outline | Offset | Box shadow | Text / background |',
    '|---|---|---|---|---|---|',
    ...rows.map(([scheme, style]) => `| ${scheme} | ${inlineCode(style.tag)} ${inlineCode(style.text)} | ${inlineCode(style.outlineStyle)} ${inlineCode(style.outlineWidth)} ${inlineCode(style.outlineColor)} | ${inlineCode(style.outlineOffset)} | ${inlineCode(style.boxShadow)} | ${inlineCode(style.color)} / ${inlineCode(style.backgroundColor)} |`),
  ].join('\n');
}

function contrastSummary(contrast) {
  if (!contrast) return '_Not measured._';
  if (contrast.status === 'error') return `_axe-core error: ${contrast.error}_`;
  if (contrast.violations.length === 0 && contrast.incomplete.length === 0) {
    return 'axe-core found no colour-contrast violation in scope. This does not measure focus-indicator contrast.';
  }
  const violations = contrast.violations.map((item) => `- ${item.id} (${item.impact}): ${item.nodes.length} node(s)`).join('\n');
  const incomplete = contrast.incomplete.map((item) => `- ${item.id}: ${item.nodes} incomplete node(s)`).join('\n');
  return [violations, incomplete].filter(Boolean).join('\n') || '_No result._';
}

export async function buildEvidencePack({
  item,
  fixturePath,
  responsePath,
  outDir,
  evidence,
}) {
  const safeId = item.reviewId.replace(/[^a-zA-Z0-9_-]/g, '_');
  const dir = path.join(outDir, 'evidence', safeId);
  mkdirSync(dir, { recursive: true });

  const selector = item.selector ?? '';
  const focusRelated = /focus|contrast|outline/i.test(`${item.issue} ${item.impact}`);

  const context = await evidence.elementContext(selector);
  const css = await evidence.cssRules(selector, { includeFocus: focusRelated });
  const focus = await evidence.focusSnapshot(selector);
  const measurementSelector = ['body', 'html'].includes(selector) ? focus.selector : selector;
  const accessible = await evidence.accessibleName(measurementSelector);
  const headings = await evidence.headingStructure();
  const targetSize = await evidence.targetSize(measurementSelector);
  const contrast = await evidence.contrast(selector);
  const screenshots = await evidence.screenshots(selector, dir);

  let finding = null;
  try {
    const parsed = parseReviewResponse(readFileSync(responsePath, 'utf8'));
    finding = parsed.findings?.[item.index] ?? null;
  } catch {
    finding = null;
  }

  const criterion = finding?.criterion ?? item.criterion;
  const proposedFix = finding?.fix ?? item.fix;
  const issue = finding?.issue ?? item.issue;
  const impact = finding?.impact ?? item.impact;
  const evidenceLevel = finding?.evidenceLevel ?? null;
  const evidenceLevelDefinition = evidenceLevel ? getObservationLevel(evidenceLevel) : null;

  const contextBlocks = [];
  if (context.status === 'match') {
    if (!context.broad) {
      contextBlocks.push(
        `### Matched element (${context.count} match${context.count === 1 ? '' : 'es'})`,
        '',
        fence('html', context.first.outerHTML),
        '',
      );
      if (context.first.parentHTML && context.first.parentHTML !== context.first.outerHTML) {
        contextBlocks.push('### Parent context', '', fence('html', context.first.parentHTML), '');
      }
    } else {
      contextBlocks.push(
        '### Scope',
        '',
        `The selector ${inlineCode(selector)} matches the whole document. The current interactive elements are shown below instead of repeating the full page markup.`,
        '',
      );
    }
    if (context.interactive?.length > 0) {
      contextBlocks.push(
        '### Interactive elements in scope',
        '',
        ...context.interactive.slice(0, 4).flatMap((element) => [
          `- ${inlineCode(element.tag)} ${inlineCode(element.text)}`,
          '',
          fence('html', element.outerHTML),
          '',
        ]),
      );
    }
    if (context.ariaSnapshot) {
      contextBlocks.push('### Accessibility tree', '', fence('yaml', context.ariaSnapshot), '');
    }
  } else {
    contextBlocks.push(`_Selector did not resolve: ${context.status}._`, '');
  }

  const imageSection = screenshots.files?.length > 0
    ? [
      '## Screenshots',
      '',
      ...screenshots.files.map((file) => {
        const label = file
          .replace(/\.png$/, '')
          .replaceAll('-', ' ');
        return `![${label}](${file})`;
      }),
      '',
      'Screenshots use Chromium media emulation. Forced-colours emulation is not Windows Contrast Themes.',
      '',
    ]
    : ['## Screenshots', '', '_No screenshots were produced._', ''];

  const markdown = [
    `# Evidence pack: ${item.reviewId}`,
    '',
    '> This is evidence for a human decision, not a decision. It does not establish conformance.',
    '',
    `- Fixture: ${inlineCode(item.fixture)}`,
    `- Response: ${inlineCode(item.response)}`,
    `- Condition: ${inlineCode(item.condition)} · sample ${item.sample}`,
    `- Priority: ${inlineCode(item.priority)}`,
    `- Preliminary disposition: ${inlineCode(item.preliminary.disposition)}`,
    `- Selector: ${inlineCode(selector)}`,
    '',
    '## What the response claimed',
    '',
    `- Criterion: ${Array.isArray(criterion) ? criterion.join(', ') : (criterion ?? 'none')}`,
    `- Issue: ${issue}`,
    `- Impact: ${impact}`,
    `- Claimed evidence level: ${evidenceLevel ? inlineCode(evidenceLevel) : 'not recorded'}`,
    '',
    '### Proposed repair (text, not applied)',
    '',
    fence('text', proposedFix),
    '',
    '## Before: current source',
    '',
    ...contextBlocks,
    '### Matching CSS rules',
    '',
    css.length > 0
      ? fence('css', css.map((rule) => `/* ${rule.selector} */\n${rule.css}`).join('\n\n'))
      : '_No matching CSS rules were found._',
    '',
    '## Rendered observations',
    '',
    `- ${context.broad ? 'First interactive role / name' : 'Computed role / name'}: ${accessible.status === 'match' ? `${inlineCode(accessible.role)} / ${inlineCode(accessible.name)}` : `not resolved (${accessible.status})`}`,
    `- Rendered size (${inlineCode(measurementSelector)}): ${targetSize.status === 'measured' ? `${targetSize.width}x${targetSize.height} CSS px` : 'not measured'}`,
    ...(context.broad ? ['- Focus measurements and screenshots use the first interactive element because the selector is broad.'] : []),
    '',
    '### Heading structure',
    '',
    fence('text', headings.headings.map((heading) => `h${heading.level}: ${heading.text}`).join('\n') || 'No headings.'),
    '',
    '### Focus styles',
    '',
    styleTable(focus),
    '',
    '### axe-core colour contrast',
    '',
    contrastSummary(contrast),
    '',
    ...imageSection,
    '## After: how to test the proposed repair',
    '',
    'The response proposes the text above. The repair is not applied automatically because free-text fixes are not executable patches.',
    '',
    '1. Copy the fixture to a temporary file.',
    '2. Apply the proposed repair to the copy.',
    '3. Run:',
    '',
    '```bash',
    `node scripts/score-review.mjs --response <saved-response.md> --fixture ${item.fixture} --render`,
    '```',
    '',
    '## Evidence boundary',
    '',
    evidenceLevelDefinition
      ? `The response claims ${inlineCode(evidenceLevel)}: ${evidenceLevelDefinition.definition}`
      : 'The response did not record an evidence level. Treat the type and prose as an unclassified claim.',
    '',
    'This pack supplies static source, browser accessibility-tree, measurement, focus-style and axe observations. It does not reproduce an interaction sequence, record expected and actual behaviour, test a screen reader, or establish user impact. A claim of `reproduced`, `human-verified`, `assistive-technology` or `disabled-user-research` needs evidence this pack does not contain.',
    '',
    '## What this pack does not establish',
    '',
    '- It does not establish WCAG conformance.',
    '- Chromium is not a screen reader; the accessibility tree is not screen-reader output.',
    '- axe-core does not measure focus-indicator contrast.',
    '- Forced-colours emulation is not Windows Contrast Themes or another OS setting.',
    '- The proposed repair has not been applied or verified.',
    '',
  ].join('\n');

  writeFileSync(path.join(dir, 'evidence.md'), `${markdown}\n`);
  return { dir, markdown: `${markdown}\n`, files: screenshots.files ?? [] };
}
