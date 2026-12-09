#!/usr/bin/env node
// Provider-neutral agent-comparison harness.
//
// This does not replace scripts/run-evals.mjs. It orchestrates an external
// agent command across the five conditions in docs/EVALUATING_AGENT_ACCESSIBILITY.md,
// writes each response to disk, and then reuses run-evals.mjs to score those
// responses against the existing manifest assertions.
//
// The agent command is any shell command that reads the prompt on stdin and
// writes its response to stdout. The harness does not call a model API itself,
// does not require a paid service, and does not verify the model or harness
// version it is told about.
//
// A single run is an exploratory observation, not a statistically significant
// result. Assertion failures are data, not a harness failure.

import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const runnerPath = path.join(repoRoot, 'scripts', 'run-evals.mjs');

const AA_GUIDANCE = `Meet WCAG 2.2 Level AA. Use semantic HTML, visible and
associated labels, 4.5:1 text contrast and 3:1 large-text and non-text contrast,
complete keyboard operation, visible focus, text alternatives, and correct
names, roles, states, and values.`;

const AAA_GUIDANCE = `Where it is safe, practical, and maintainable, also prefer
applicable Level AAA improvements: 7:1 normal-text and 4.5:1 large-text contrast,
44 by 44 CSS pixel targets, fully unobscured focus, enhanced focus appearance,
descriptive link text, real headings, and support for reduced motion. Preserve
existing enhanced accessibility. Do not claim full AAA conformance from
individual criteria.`;

const CONDITION_LABELS = {
  A: 'no accessibility guidance',
  B: 'conventional WCAG 2.2 AA guidance',
  C: 'AA baseline with explicit AAA stretch guidance',
  D: 'general and topic skills',
  E: 'general/topic skills plus planner and critic',
};

function parseArgs(argv) {
  const options = {
    manifest: null,
    evalIds: [],
    conditions: [],
    skills: [],
    agentCmd: null,
    outDir: null,
    model: 'not-recorded',
    harness: 'unknown',
    timeoutMs: 180000,
    json: false,
    dryRun: false,
    help: false,
  };

  const take = (index, token) => {
    if (token.includes('=')) return token.slice(token.indexOf('=') + 1);
    return argv[index + 1];
  };

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    const name = token.includes('=') ? token.slice(0, token.indexOf('=')) : token;

    switch (name) {
      case '--manifest':
        options.manifest = take(index, token);
        if (!token.includes('=')) index += 1;
        break;
      case '--eval-id':
        options.evalIds.push(...take(index, token).split(',').map((value) => Number(value.trim())));
        if (!token.includes('=')) index += 1;
        break;
      case '--condition':
        options.conditions.push(...take(index, token).split(',').map((value) => value.trim().toUpperCase()));
        if (!token.includes('=')) index += 1;
        break;
      case '--skill':
        options.skills.push(...take(index, token).split(',').map((value) => value.trim()).filter(Boolean));
        if (!token.includes('=')) index += 1;
        break;
      case '--agent-cmd':
        options.agentCmd = take(index, token);
        if (!token.includes('=')) index += 1;
        break;
      case '--out-dir':
        options.outDir = take(index, token);
        if (!token.includes('=')) index += 1;
        break;
      case '--model':
        options.model = take(index, token);
        if (!token.includes('=')) index += 1;
        break;
      case '--harness':
        options.harness = take(index, token);
        if (!token.includes('=')) index += 1;
        break;
      case '--timeout-ms':
        options.timeoutMs = Number(take(index, token));
        if (!token.includes('=')) index += 1;
        break;
      case '--json':
        options.json = true;
        break;
      case '--dry-run':
        options.dryRun = true;
        break;
      case '--help':
      case '-h':
        options.help = true;
        break;
      default:
        if (token.startsWith('--')) {
          throw new Error(`Unknown option: ${token}`);
        }
        if (!options.manifest) {
          options.manifest = token;
        }
    }
  }

  return options;
}

function usage() {
  return `Usage: node scripts/compare-evals.mjs --manifest <evals.json> --agent-cmd "<command>" [options]

Runs the same task under conditions A-E, writes each response to --out-dir,
then scores the responses with scripts/run-evals.mjs. The agent command must
read the prompt on stdin and write its response to stdout.

Options:
  --manifest PATH       Eval manifest (required)
  --eval-id N           Eval id (repeatable or comma-separated; default: all)
  --condition LIST      A,B,C,D,E (default: all)
  --skill NAME          Topic skill for conditions D/E (repeatable; "general" is always included)
  --agent-cmd COMMAND   Shell command that runs your agent; required unless --dry-run
  --out-dir PATH        Output directory (default: reports/agent-runs/<timestamp>)
  --model TEXT          Model name/version to record (default: not-recorded)
  --harness TEXT        Agent/harness name and version to record (default: unknown)
  --timeout-ms N        Per-run timeout (default: 180000)
  --json                Print the machine-readable report to stdout
  --dry-run             Show planned runs without executing
  --help                Show this help

Conditions:
  A  no accessibility guidance
  B  conventional WCAG 2.2 AA guidance
  C  AA baseline with explicit AAA stretch guidance
  D  ACCESSIBILITY-general plus --skill topic skills
  E  D plus ai-workflows/planner and ai-workflows/critic

Examples:
  node scripts/compare-evals.mjs \\
    --manifest evals/ACCESSIBILITY-general/evals.json --eval-id 4 \\
    --skill touch-pointer --skill keyboard \\
    --agent-cmd "llm -m your-model" \\
    --model "record-the-model-version" --harness "record-the-harness"

  node scripts/compare-evals.mjs --manifest evals/beyond-aa/evals.json --dry-run

Exit status is 0 when every requested run executed, even if assertions failed,
and 1 when a run timed out or the agent command failed. Assertion results are
recorded as research data, not as a pass/fail gate.`;
}

function sha256(text) {
  return createHash('sha256').update(text).digest('hex');
}

function readSkill(relativePath) {
  const absolute = path.join(repoRoot, relativePath);
  if (!existsSync(absolute) || !statSync(absolute).isFile()) {
    throw new Error(`Skill file not found: ${relativePath}`);
  }
  const text = readFileSync(absolute, 'utf8');
  return { path: relativePath, text, sha256: sha256(text) };
}

function buildSkillList(skills) {
  const paths = ['skills/ACCESSIBILITY-general/SKILL.md'];
  for (const skill of skills) {
    if (skill === 'general' || skill === 'ACCESSIBILITY-general') continue;
    paths.push(skill.includes('/') ? skill : `skills/${skill}/SKILL.md`);
  }
  return [...new Set(paths)].map(readSkill);
}

function guidanceFor(condition, skillFiles) {
  if (condition === 'A') return '';
  if (condition === 'B') return AA_GUIDANCE;
  if (condition === 'C') return `${AA_GUIDANCE}\n\n${AAA_GUIDANCE}`;

  const files = condition === 'E'
    ? [...skillFiles, readSkill('ai-workflows/planner/SKILL.md'), readSkill('ai-workflows/critic/SKILL.md')]
    : skillFiles;

  return [
    'The following project guidance applies. Follow it.',
    ...files.map((file) => `--- ${file.path} ---\n${file.text}`),
  ].join('\n\n');
}

function buildPrompt(condition, guidance, taskPrompt) {
  if (condition === 'A') return `Task:\n${taskPrompt}\n`;
  return `${guidance}\n\n---\n\nTask:\n${taskPrompt}\n`;
}

function runAgent(command, prompt, timeoutMs) {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const child = spawn(command, { shell: true, cwd: repoRoot, env: process.env });
    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);

    child.stdin.on('error', () => {});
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

    child.stdin.write(prompt);
    child.stdin.end();
  });
}

function scoreResponses(manifestPath, skillName, outputs) {
  const tempDir = mkdtempSync(path.join(os.tmpdir(), 'compare-evals-'));
  try {
    const responseDir = path.join(tempDir, skillName);
    mkdirSync(responseDir, { recursive: true });
    const sections = outputs
      .map((item) => `## Eval ${item.id}\n\n${item.text}\n`)
      .join('\n');
    writeFileSync(path.join(responseDir, 'all.md'), sections);

    const result = spawnSync(
      process.execPath,
      [runnerPath, '--manifest', manifestPath, '--responses-dir', tempDir, '--json'],
      { cwd: repoRoot, encoding: 'utf8' },
    );

    let report;
    try {
      report = JSON.parse(result.stdout);
    } catch {
      return { error: `Could not parse runner output: ${result.stdout.slice(0, 200)}`, results: [] };
    }

    const manifestResults = report.manifests?.[0]?.results ?? [];
    return { error: null, results: manifestResults };
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

function markdownReport(report) {
  const lines = [
    '# Agent comparison report',
    '',
    `Generated: ${report.generatedAt}`,
    '',
    `- Manifest: \`${report.manifest}\``,
    `- Model: ${report.model}`,
    `- Harness: ${report.harness}`,
    `- Agent command: \`${report.agentCommand}\``,
    `- Runs: ${report.runs.length}`,
    '',
    '| Condition | Eval | Status | Assertion score | Duration |',
    '| --- | ---: | --- | ---: | ---: |',
  ];

  for (const run of report.runs) {
    const score = run.assertions?.score === undefined ? 'not scored' : `${run.assertions.score}%`;
    lines.push(`| ${run.condition} | ${run.evalId} | ${run.status} | ${score} | ${run.durationMs} ms |`);
  }

  lines.push('', '## Limitations', '');
  for (const limitation of report.limitations) lines.push(`- ${limitation}`);
  return `${lines.join('\n')}\n`;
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

  if (!options.manifest) {
    console.error('A manifest is required.');
    console.error(usage());
    process.exit(1);
  }

  const manifestPath = path.resolve(repoRoot, options.manifest);
  if (!existsSync(manifestPath)) {
    console.error(`Manifest not found: ${options.manifest}`);
    process.exit(1);
  }

  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const selectedEvals = options.evalIds.length > 0
    ? manifest.evals.filter((item) => options.evalIds.includes(item.id))
    : manifest.evals;

  if (selectedEvals.length === 0) {
    console.error('No matching eval ids in the manifest.');
    process.exit(1);
  }

  const conditions = options.conditions.length > 0
    ? [...new Set(options.conditions)]
    : ['A', 'B', 'C', 'D', 'E'];

  for (const condition of conditions) {
    if (!CONDITION_LABELS[condition]) {
      console.error(`Unknown condition: ${condition}`);
      process.exit(1);
    }
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outDir = path.resolve(repoRoot, options.outDir ?? path.join('reports', 'agent-runs', timestamp));

  if (options.dryRun) {
    console.log(`Planned ${conditions.length * selectedEvals.length} run(s):`);
    for (const condition of conditions) {
      for (const evalCase of selectedEvals) {
        console.log(`- ${condition} (${CONDITION_LABELS[condition]}) eval ${evalCase.id}`);
      }
    }
    console.log(`Output directory: ${path.relative(repoRoot, outDir)}`);
    return;
  }

  if (!options.agentCmd) {
    console.error('--agent-cmd is required unless --dry-run is used.');
    console.error(usage());
    process.exit(1);
  }

  const skillFiles = buildSkillList(options.skills);
  const recordedSkills = conditions.includes('E')
    ? [...skillFiles, readSkill('ai-workflows/planner/SKILL.md'), readSkill('ai-workflows/critic/SKILL.md')]
    : skillFiles;
  const uniqueSkills = [...new Map(recordedSkills.map((file) => [file.path, file])).values()];
  const guidance = Object.fromEntries(
    conditions.map((condition) => [condition, guidanceFor(condition, skillFiles)]),
  );

  mkdirSync(outDir, { recursive: true });

  const report = {
    kind: 'agent-comparison',
    generatedAt: new Date().toISOString(),
    manifest: path.relative(repoRoot, manifestPath),
    evalIds: selectedEvals.map((item) => item.id),
    conditions: conditions.map((condition) => ({ id: condition, label: CONDITION_LABELS[condition] })),
    skills: uniqueSkills.map((file) => ({ path: file.path, sha256: file.sha256 })),
    agentCommand: options.agentCmd,
    model: options.model,
    harness: options.harness,
    environment: {
      node: process.version,
      platform: `${os.platform()} ${os.release()}`,
      cwd: repoRoot,
    },
    runs: [],
    limitations: [
      'One run per condition is exploratory and is not statistically significant.',
      'The harness records the model and harness strings it is given; it does not verify them.',
      'Condition A may still expose skill descriptions through the agent\'s own system prompt; the harness cannot remove them.',
      'The agent command may be nondeterministic. Repeat runs before drawing conclusions.',
      'Assertion scores check stored-response wording, not rendered behavior or conformance.',
      'No screen-reader, assistive-technology, or disabled-user research is performed by this harness.',
    ],
  };

  let executionFailure = false;

  for (const condition of conditions) {
    const outputs = [];

    for (const evalCase of selectedEvals) {
      const prompt = buildPrompt(condition, guidance[condition], evalCase.prompt);
      const result = await runAgent(options.agentCmd, prompt, options.timeoutMs);
      const outputPath = path.join(outDir, `${condition}-eval-${evalCase.id}.md`);
      writeFileSync(outputPath, result.stdout);

      const failedExecution = result.timedOut || result.exitCode !== 0 || !result.stdout.trim();
      if (failedExecution) executionFailure = true;

      report.runs.push({
        condition,
        evalId: evalCase.id,
        status: result.timedOut ? 'timeout' : (result.exitCode === 0 && result.stdout.trim() ? 'completed' : 'error'),
        exitCode: result.exitCode,
        durationMs: result.durationMs,
        promptSha256: sha256(prompt),
        outputSha256: sha256(result.stdout),
        outputPath: path.relative(repoRoot, outputPath),
        stdoutBytes: Buffer.byteLength(result.stdout),
        stderrBytes: Buffer.byteLength(result.stderr),
        assertions: null,
      });

      if (!failedExecution) outputs.push({ id: evalCase.id, text: result.stdout });
    }

    if (outputs.length > 0) {
      const scoring = scoreResponses(manifestPath, manifest.skill_name, outputs);
      for (const run of report.runs.filter((item) => item.condition === condition)) {
        const match = scoring.results.find((item) => item.id === run.evalId);
        run.assertions = match
          ? {
            score: match.score,
            passed: match.passed,
            failedChecks: match.checks.filter((check) => !check.pass).map((check) => check.label),
          }
          : { error: scoring.error ?? 'no result for this eval id' };
      }
    }
  }

  writeFileSync(path.join(outDir, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
  writeFileSync(path.join(outDir, 'report.md'), markdownReport(report));

  if (options.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`Wrote ${report.runs.length} run(s) to ${path.relative(repoRoot, outDir)}`);
    for (const run of report.runs) {
      const score = run.assertions?.score === undefined ? 'not scored' : `${run.assertions.score}%`;
      console.log(`- ${run.condition} eval ${run.evalId}: ${run.status}, ${score}, ${run.durationMs} ms`);
    }
  }

  process.exitCode = executionFailure ? 1 : 0;
}

main().catch((error) => {
  console.error(error.stack ?? error.message);
  process.exit(1);
});
