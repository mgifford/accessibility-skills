#!/usr/bin/env node
// Deterministic repair-pattern lookup using the canonical implementation.
//
// This script does not implement retrieval. It imports the published
// ACCESSIBILITY.md `findRepairPatterns` function and the generated catalogue
// from a local canonical checkout, then prints a bounded result.
//
// It is offline by design. If the canonical checkout or catalogue is missing it
// fails clearly; it never falls back to a network request or an invented record.

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function usage() {
  return `Usage: node scripts/repair-lookup.mjs --canonical <ACCESSIBILITY.md> [query] [options]

Imports the published canonical catalogue and retrieval function; it does not
contain a copy of either. All query fields are optional, but at least one of
--component, --rule, --barrier, or --wcag is required.

Options:
  --canonical PATH    Local ACCESSIBILITY.md checkout (default: ../ACCESSIBILITY.md)
  --component NAME    Pattern component or alias, e.g. dialog
  --rule ID           Automated rule id, e.g. aria-dialog-name
  --engine NAME       Engine for --rule, e.g. axe-core
  --barrier ID        Barrier id, e.g. dialog-unnamed
  --wcag SC           WCAG success criterion, e.g. 4.1.2
  --framework NAME    Installed framework, e.g. drupal
  --design-system N   Installed design system
  --strategy NAME     Repair strategy
  --profile NAME      summary | repair | evidence | full (default: summary)
  --context FILE      JSON technology-context file
  --json              Print the projected result as JSON
  --help              Show this help

Examples:
  node scripts/repair-lookup.mjs --canonical ../ACCESSIBILITY.md \\
    --component dialog --rule aria-dialog-name --profile summary

  node scripts/repair-lookup.mjs --canonical ../ACCESSIBILITY.md \\
    --barrier dialog-unnamed --framework drupal --json`;
}

function parseArgs(argv) {
  const options = {
    canonical: path.join(repoRoot, '..', 'ACCESSIBILITY.md'),
    query: { profile: 'summary' },
    json: false,
    help: false,
  };

  const take = (index, token) => {
    if (token.includes('=')) return token.slice(token.indexOf('=') + 1);
    return argv[index + 1];
  };

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    const name = token.includes('=') ? token.slice(0, token.indexOf('=')) : token;
    const advance = () => { if (!token.includes('=')) index += 1; };

    switch (name) {
      case '--canonical': options.canonical = take(index, token); advance(); break;
      case '--component': options.query.component = take(index, token); advance(); break;
      case '--rule': options.query.ruleId = take(index, token); advance(); break;
      case '--engine': options.query.engine = take(index, token); advance(); break;
      case '--barrier': options.query.barrierId = take(index, token); advance(); break;
      case '--wcag': options.query.wcag = take(index, token); advance(); break;
      case '--framework': options.query.framework = take(index, token); advance(); break;
      case '--design-system': options.query.designSystem = take(index, token); advance(); break;
      case '--strategy': options.query.strategy = take(index, token); advance(); break;
      case '--profile': options.query.profile = take(index, token); advance(); break;
      case '--context': options.contextPath = take(index, token); advance(); break;
      case '--json': options.json = true; break;
      case '--help':
      case '-h': options.help = true; break;
      default:
        throw new Error(`Unknown option: ${token}`);
    }
  }

  return options;
}

function summary(results) {
  const lines = [];
  for (const pattern of results) {
    lines.push(`${pattern.id} — ${pattern.title}`);
    lines.push(`  applicability: ${pattern.applicability?.status ?? 'unknown'}`);
    for (const option of pattern.repair_options ?? []) {
      const status = option.applicability?.status ?? 'unknown';
      lines.push(`  - ${option.id} [${option.strategy}] rank ${option.rank} (${status})`);
    }
  }
  return lines.join('\n');
}

async function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    console.error(usage());
    process.exit(1);
  }

  if (options.help) {
    console.log(usage());
    return;
  }

  const hasQuery = ['component', 'ruleId', 'barrierId', 'wcag'].some((field) => options.query[field]);
  if (!hasQuery) {
    console.error('Provide at least one of --component, --rule, --barrier, or --wcag.');
    console.error(usage());
    process.exit(1);
  }

  const canonical = path.resolve(repoRoot, options.canonical);
  const cataloguePath = path.join(canonical, 'examples', 'repair-catalogue', 'generated', 'repair-patterns', 'catalogue.json');
  const retrievePath = path.join(canonical, 'examples', 'repair-catalogue', 'lib', 'retrieve.mjs');

  if (!existsSync(cataloguePath) || !existsSync(retrievePath)) {
    console.error(`Canonical repair catalogue not found under ${canonical}.`);
    console.error('Pass --canonical with a checkout that contains examples/repair-catalogue/.');
    console.error('No network fallback is attempted and no record is invented.');
    process.exit(1);
  }

  if (options.contextPath) {
    const contextPath = path.resolve(repoRoot, options.contextPath);
    options.query.context = JSON.parse(readFileSync(contextPath, 'utf8'));
  }

  const catalogue = JSON.parse(readFileSync(cataloguePath, 'utf8'));
  const { findRepairPatterns } = await import(pathToFileURL(retrievePath).href);
  const results = findRepairPatterns(catalogue, options.query);

  if (options.json) {
    console.log(JSON.stringify({ catalogueVersion: catalogue.catalogue_version, schemaVersion: catalogue.schema_version, query: options.query, results }, null, 2));
  } else {
    if (results.length === 0) {
      console.log('No matching repair patterns. State the gap; do not invent a record.');
      return;
    }
    console.log(summary(results));
  }
}

main().catch((error) => {
  console.error(error.stack ?? error.message);
  process.exit(1);
});
