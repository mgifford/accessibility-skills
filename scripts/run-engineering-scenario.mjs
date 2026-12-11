#!/usr/bin/env node
// Run one engineering scenario prompt through an external agent command.
//
// This is the scenario execution layer, not a second model adapter. The command
// reads the prompt on stdin and writes its answer to stdout, like
// scripts/compare-evals.mjs. The runner:
//   - keeps the contract and assertions out of the working directory;
//   - runs the command in a temporary directory;
//   - extracts a complete HTML document from the response;
//   - records provenance and leaves assertions as not-run.
//
// It does not score accessibility and does not claim a model result.

import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const engineeringRoot = path.join(repoRoot, 'evals', 'engineering');
const extractor = path.join(repoRoot, 'scripts', 'extract-html.mjs');

function sha256(text) {
  return createHash('sha256').update(text).digest('hex');
}

function parseArgs(argv) {
  const options = {
    scenario: null,
    condition: 'baseline',
    guidanceFiles: [],
    actionsFile: null,
    behaviour: false,
    verification: false,
    agentCmd: null,
    outDir: null,
    model: 'not-recorded',
    harness: 'unknown',
    timeoutMs: 240000,
    dryRun: false,
    evaluate: false,
    json: false,
  };
  const take = (index, token) => (
    token.includes('=') ? token.slice(token.indexOf('=') + 1) : argv[index + 1]
  );
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    const name = token.includes('=') ? token.slice(0, token.indexOf('=')) : token;
    switch (name) {
      case '--scenario': options.scenario = take(index, token); if (!token.includes('=')) index += 1; break;
      case '--condition': options.condition = take(index, token); if (!token.includes('=')) index += 1; break;
      case '--guidance-file': options.guidanceFiles.push(take(index, token)); if (!token.includes('=')) index += 1; break;
      case '--actions-file': options.actionsFile = take(index, token); if (!token.includes('=')) index += 1; break;
      case '--behaviour': options.behaviour = true; break;
      case '--verification': options.verification = true; break;
      case '--agent-cmd': options.agentCmd = take(index, token); if (!token.includes('=')) index += 1; break;
      case '--out-dir': options.outDir = take(index, token); if (!token.includes('=')) index += 1; break;
      case '--model': options.model = take(index, token); if (!token.includes('=')) index += 1; break;
      case '--harness': options.harness = take(index, token); if (!token.includes('=')) index += 1; break;
      case '--timeout-ms': options.timeoutMs = Number(take(index, token)); if (!token.includes('=')) index += 1; break;
      case '--dry-run': options.dryRun = true; break;
      case '--evaluate': options.evaluate = true; break;
      case '--json': options.json = true; break;
      case '--help':
      case '-h': options.help = true; break;
      default: if (token.startsWith('--')) throw new Error(`Unknown option: ${token}`);
    }
  }
  return options;
}

function usage() {
  return `Usage: node scripts/run-engineering-scenario.mjs --scenario <id> --agent-cmd "<command>" [options]

Options:
  --scenario ID        theme-aware-website or dynamic-form (required)
  --condition NAME     baseline (default), guided, or another recorded intervention
  --guidance-file PATH Add a guidance file to the prompt (repeatable); its hash is recorded
  --actions-file PATH  Record observed actions for behaviour scoring
  --behaviour          Run the engineering-behaviour scorer after the scenario
  --verification       Run the verification-behaviour scorer after the scenario
  --agent-cmd COMMAND  shell command that reads the prompt on stdin and writes the answer to stdout
  --out-dir PATH       output directory (default: reports/engineering-runs/<timestamp>)
  --model TEXT         model identifier to record
  --harness TEXT       harness identifier to record
  --timeout-ms N       per-run timeout (default: 240000)
  --dry-run            show the plan; no command is executed
  --evaluate           run the scenario's implemented assertion subset on the extracted site
  --json               print the machine-readable run record

The runner does not evaluate accessibility. It writes the response, the extracted
HTML, and a run record whose assertions are 'not-run'. The contract, assertion
catalogue and answer keys are not placed in the working directory.`;
}

function readContract(scenario) {
  const dir = path.join(engineeringRoot, 'scenarios', scenario);
  const contractPath = path.join(dir, 'contract.json');
  if (!existsSync(contractPath)) throw new Error(`Unknown scenario: ${scenario}`);
  const contract = JSON.parse(readFileSync(contractPath, 'utf8'));
  const promptPath = path.join(dir, contract.prompt.path);
  const prompt = readFileSync(promptPath, 'utf8');
  if (sha256(prompt) !== contract.prompt.sha256) {
    throw new Error(`Prompt hash does not match contract for ${scenario}`);
  }
  return { contract, prompt, dir };
}

function runAgent(command, prompt, cwd, timeoutMs) {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const child = spawn(command, { shell: true, cwd, env: process.env });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', (error) => {
      clearTimeout(timer);
      resolve({ stdout, stderr: `${stderr}${error.message}`, exitCode: null, timedOut, durationMs: Date.now() - startedAt });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, exitCode: code, timedOut, durationMs: Date.now() - startedAt });
    });
    child.stdin.on('error', () => {});
    child.stdin.write(prompt);
    child.stdin.end();
  });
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
  if (!options.scenario) {
    console.error('--scenario is required.');
    console.error(usage());
    process.exit(1);
  }

  let loaded;
  try {
    loaded = readContract(options.scenario);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
  const { contract } = loaded;
  const guidanceSources = options.guidanceFiles.map((file) => {
    const absolute = path.resolve(repoRoot, file);
    if (!existsSync(absolute)) throw new Error(`Guidance file not found: ${file}`);
    const text = readFileSync(absolute, 'utf8');
    return { path: file, sha256: sha256(text), text };
  });
  const prompt = [
    ...guidanceSources.map((source) => `--- ${source.path} ---\n${source.text}`),
    loaded.prompt,
  ].join('\n\n');
  const executedPromptSha256 = sha256(prompt);
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outDir = path.resolve(repoRoot, options.outDir ?? path.join('reports', 'engineering-runs', timestamp));

  if (options.dryRun) {
    console.log(`Scenario: ${contract.id} ${contract.version}`);
    console.log(`Condition: ${options.condition}`);
    console.log(`Prompt: ${contract.prompt.path} (${contract.prompt.sha256})`);
    console.log(`Guidance files: ${guidanceSources.length}`);
    console.log(`Actions file: ${options.actionsFile ?? 'none'}`);
    console.log(`Behaviour score: ${options.behaviour ? 'yes' : 'no'}`);
    console.log(`Verification score: ${options.verification ? 'yes' : 'no'}`);
    console.log(`Requirements: ${contract.requirements.length}`);
    console.log(`Evaluation: ${options.evaluate ? 'implemented subset after extraction' : 'not run'}`);
    console.log(`Manual requirements: ${contract.manualRequirements.length}`);
    console.log('Isolation: contract, assertions and answer keys are withheld from the working directory.');
    console.log(`Output directory: ${path.relative(repoRoot, outDir)}`);
    return;
  }
  if (!options.agentCmd) {
    console.error('--agent-cmd is required unless --dry-run is used.');
    process.exit(1);
  }

  mkdirSync(outDir, { recursive: true });
  let actions = null;
  if (options.actionsFile) {
    const actionsPath = path.resolve(repoRoot, options.actionsFile);
    if (!existsSync(actionsPath)) throw new Error(`Actions file not found: ${options.actionsFile}`);
    actions = JSON.parse(readFileSync(actionsPath, 'utf8'));
    writeFileSync(path.join(outDir, 'actions.json'), `${JSON.stringify(actions, null, 2)}\n`);
  }
  const workDir = mkdtempSync(path.join(os.tmpdir(), `engineering-${contract.id}-`));
  let result;
  try {
    writeFileSync(path.join(workDir, 'prompt.txt'), prompt);
    result = await runAgent(options.agentCmd, prompt, workDir, options.timeoutMs);
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }

  writeFileSync(path.join(outDir, 'response.md'), result.stdout);
  writeFileSync(path.join(outDir, 'prompt.txt'), prompt);
  const siteDir = path.join(outDir, 'site');
  mkdirSync(siteDir, { recursive: true });
  let extraction = { status: 'not-run', error: null };
  if (result.stdout.trim()) {
    const extracted = spawnSync(process.execPath, [extractor], {
      cwd: repoRoot,
      input: result.stdout,
      encoding: 'utf8',
    });
    if (extracted.status === 0) {
      writeFileSync(path.join(siteDir, 'index.html'), extracted.stdout);
      extraction = { status: 'extracted', bytes: Buffer.byteLength(extracted.stdout) };
    } else {
      extraction = { status: 'failed', error: extracted.stderr.trim() };
    }
  }

  let evaluation = { status: 'not-run', report: null, summary: null };
  if (options.evaluate && extraction.status === 'extracted') {
    const evaluatorName = contract.id === 'theme-aware-website'
      ? 'evaluate-engineering-site.mjs'
      : (contract.id === 'dynamic-form' ? 'evaluate-engineering-form.mjs' : null);
    if (evaluatorName) {
      const evaluationDir = path.join(outDir, 'evaluation');
      const evaluated = spawnSync(process.execPath, [
        path.join(repoRoot, 'scripts', evaluatorName),
        '--site', path.join(siteDir, 'index.html'),
        '--out', evaluationDir,
      ], { cwd: repoRoot, encoding: 'utf8' });
      if (evaluated.status === 0 && existsSync(path.join(evaluationDir, 'report.json'))) {
        const report = JSON.parse(readFileSync(path.join(evaluationDir, 'report.json'), 'utf8'));
        evaluation = { status: 'executed-subset', report: 'evaluation/report.json', summary: report.summary };
      } else {
        evaluation = { status: 'execution-error', report: null, summary: null, error: evaluated.stderr.trim() };
      }
    }
  }

  const failedExecution = result.timedOut || result.exitCode !== 0 || !result.stdout.trim();
  const record = {
    schemaVersion: '1.0.0',
    kind: 'engineering-scenario-run',
    methodologyVersion: '1.0.0',
    runId: path.basename(outDir),
    evaluatedAt: new Date().toISOString(),
    scenario: {
      id: contract.id,
      version: contract.version,
      promptSha256: contract.prompt.sha256,
      executedPromptSha256,
    },
    guidance: guidanceSources.map((source) => ({ path: source.path, sha256: source.sha256 })),
    condition: options.condition,
    model: { id: options.model },
    harness: { name: options.harness },
    status: result.timedOut ? 'execution-error' : (failedExecution ? 'execution-error' : 'completed'),
    durationMs: result.durationMs,
    responseSha256: sha256(result.stdout),
    artifacts: {
      prompt: 'prompt.txt',
      response: 'response.md',
      site: extraction.status === 'extracted' ? 'site/index.html' : null,
    },
    extraction,
    isolation: {
      workingDirectory: 'ephemeral temporary directory, deleted after the run',
      contractInWorkingDirectory: false,
      assertionCatalogueInWorkingDirectory: false,
      repositoryAccess: 'not restricted by this runner; the agent command may read files outside the temporary directory',
      limitation: 'A restricted checkout or container is still required for a repository-aware baseline.',
    },
    tools: {
      available: 'not recorded by this runner',
      used: 'not recorded by this runner',
    },
    assertions: {
      status: evaluation.status === 'executed-subset' ? 'executed-subset' : 'not-run',
      note: evaluation.status === 'executed-subset'
        ? 'Only the implementation subset ran. Requirements not implemented by the evaluator remain not-tested; a completed run is not an accessibility result.'
        : 'This runner does not execute accessibility assertions. A completed run is not an accessibility result.',
    },
    evaluation,
    actions: actions ? 'actions.json' : null,
    manualRequirements: contract.manualRequirements,
    limitations: [
      'One run, one prompt; no accessibility assertion was executed.',
      'The model and harness strings are recorded, not verified.',
      'The working directory is isolated, but the agent command is not sandboxed.',
      'No screen-reader, assistive-technology or disabled-user research was performed.',
      'A generated site is not evidence of conformance.',
    ],
  };

  writeFileSync(path.join(outDir, 'run.json'), `${JSON.stringify(record, null, 2)}\n`);
  if (options.verification) {
    const verification = spawnSync(process.execPath, [path.join(repoRoot, 'scripts', 'score-verification-behaviour.mjs'), '--run', outDir, '--json'], { cwd: repoRoot, encoding: 'utf8' });
    if (verification.status === 0 && verification.stdout.trim()) {
      const report = JSON.parse(verification.stdout);
      writeFileSync(path.join(outDir, 'verification.json'), `${JSON.stringify(report, null, 2)}\n`);
      record.verification = { report: 'verification.json', summary: report.summary };
    } else {
      record.verification = { error: verification.stderr.trim() || 'verification scorer failed' };
    }
  }
  if (options.behaviour) {
    const behaviour = spawnSync(process.execPath, [path.join(repoRoot, 'scripts', 'score-engineering-behaviour.mjs'), '--run', outDir, '--json'], { cwd: repoRoot, encoding: 'utf8' });
    if (behaviour.status === 0 && behaviour.stdout.trim()) {
      const report = JSON.parse(behaviour.stdout);
      writeFileSync(path.join(outDir, 'behaviour.json'), `${JSON.stringify(report, null, 2)}\n`);
      record.behaviour = { report: 'behaviour.json', summary: report.summary };
    } else {
      record.behaviour = { error: behaviour.stderr.trim() || 'behaviour scorer failed' };
    }
    writeFileSync(path.join(outDir, 'run.json'), `${JSON.stringify(record, null, 2)}\n`);
  }
  if (options.verification || options.behaviour) writeFileSync(path.join(outDir, 'run.json'), `${JSON.stringify(record, null, 2)}\n`);
  if (options.json) console.log(JSON.stringify(record, null, 2));
  else {
    console.log(`Wrote ${path.relative(repoRoot, outDir)}/run.json`);
    console.log(`Status: ${record.status}; extraction: ${record.extraction.status}; assertions: ${record.assertions.status}`);
  }
  process.exitCode = failedExecution ? 1 : 0;
}

main().catch((error) => {
  console.error(error.stack ?? error.message);
  process.exit(1);
});
