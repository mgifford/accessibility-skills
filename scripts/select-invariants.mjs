#!/usr/bin/env node
// Print the accessibility invariants that apply to a scenario.
//
// The output is a starting set for an evaluation plan, not a compliance
// checklist. A person decides which invariants apply and how to verify them.

import { loadInvariants, selectInvariants, validateInvariants } from './lib/invariants.mjs';

const args = process.argv.slice(2);
const json = args.includes('--json');
const tags = [];

for (let index = 0; index < args.length; index += 1) {
  const token = args[index];
  if (token === '--tag' || token === '--scenario') {
    tags.push(args[index + 1]);
    index += 1;
  } else if (token.startsWith('--tag=')) {
    tags.push(token.slice('--tag='.length));
  } else if (token === '--help' || token === '-h') {
    console.log('Usage: node scripts/select-invariants.mjs --tag <dialog|form|menu|...> [--json]');
    process.exit(0);
  }
}

const catalogue = loadInvariants();
const validation = validateInvariants(catalogue);
if (validation.issues.length > 0) {
  console.error(`Invariant catalogue is invalid: ${validation.issues.length} issue(s)`);
  for (const issue of validation.issues) console.error(`- ${issue.path}: ${issue.message}`);
  process.exit(1);
}

const selected = selectInvariants(tags, catalogue);
if (json) {
  console.log(JSON.stringify({
    status: catalogue.status,
    owner: catalogue.owner,
    tags,
    invariants: selected,
  }, null, 2));
  process.exit(0);
}

console.log(`Invariants for: ${tags.length > 0 ? tags.join(', ') : 'all scenarios'}`);
console.log(`${catalogue.note}\n`);
for (const invariant of selected) {
  console.log(`- ${invariant.id} (${invariant.area}): ${invariant.statement}`);
  console.log(`  Verify: ${invariant.verification.join('; ')}`);
  console.log(`  Refs: ${invariant.canonicalRefs.join('; ')}`);
}
