#!/usr/bin/env node
// Cloudflare Workers AI adapter for scripts/compare-evals.mjs.
//
// Reads the prompt on stdin, sends one OpenAI-compatible chat completion, and
// prints the answer. It does not call a model unless explicitly run, and it
// keeps a local daily/interval budget so an evaluation loop cannot run away.
//
// Required environment:
//   CLOUDFLARE_ACCOUNT_ID
//   CLOUDFLARE_API_TOKEN
//   CLOUDFLARE_AI_MODEL       e.g. @cf/meta/llama-3.1-8b-instruct-fp8-fast
// Optional:
//   CLOUDFLARE_AI_GATEWAY_ID  routes through AI Gateway for server-side limits
//   CLOUDFLARE_AI_BASE_URL    default https://api.cloudflare.com/client/v4
//   CLOUDFLARE_AI_STATE       default reports/agent-runs/.cloudflare-ai-state.json
//
// The token is never printed or written to disk.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function usage() {
  return `Usage: node scripts/cloudflare-agent.mjs [options] < prompt

Options:
  --model NAME              Override CLOUDFLARE_AI_MODEL
  --gateway ID              Override CLOUDFLARE_AI_GATEWAY_ID
  --max-output-tokens N     Cap completion length (default: 800)
  --max-requests-per-day N  Local daily cap (default: 40)
  --min-interval-ms N       Minimum gap between requests (default: 5000)
  --state PATH              Budget state file
  --dry-run                 Print the redacted request plan; no network call
  --help                    Show this help

The adapter sends one non-streaming request to:
  /accounts/{account_id}/ai/v1/chat/completions

Server-side rate limiting should also be configured on the AI Gateway. The local
caps are a second guard, not a replacement.`;
}

function parseArgs(argv) {
  const options = {
    model: process.env.CLOUDFLARE_AI_MODEL,
    gateway: process.env.CLOUDFLARE_AI_GATEWAY_ID,
    maxOutputTokens: 800,
    temperature: 0,
    maxRequestsPerDay: 40,
    minIntervalMs: 5000,
    statePath: process.env.CLOUDFLARE_AI_STATE
      ?? path.join(repoRoot, 'reports', 'agent-runs', '.cloudflare-ai-state.json'),
    dryRun: false,
    help: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    const next = () => argv[index + 1];
    switch (token) {
      case '--model': options.model = next(); index += 1; break;
      case '--gateway': options.gateway = next(); index += 1; break;
      case '--max-output-tokens': options.maxOutputTokens = Number(next()); index += 1; break;
      case '--temperature': options.temperature = Number(next()); index += 1; break;
      case '--max-requests-per-day': options.maxRequestsPerDay = Number(next()); index += 1; break;
      case '--min-interval-ms': options.minIntervalMs = Number(next()); index += 1; break;
      case '--state': options.statePath = next(); index += 1; break;
      case '--dry-run': options.dryRun = true; break;
      case '--help':
      case '-h': options.help = true; break;
      default: throw new Error(`Unknown option: ${token}`);
    }
  }

  return options;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function loadState(statePath) {
  try {
    const state = JSON.parse(readFileSync(statePath, 'utf8'));
    if (state.date === today()) return state;
  } catch {
    // Missing or invalid state starts a fresh day.
  }
  return { date: today(), count: 0, lastRequestAt: 0 };
}

function saveState(statePath, state) {
  mkdirSync(path.dirname(statePath), { recursive: true });
  const temporary = `${statePath}.${process.pid}.tmp`;
  writeFileSync(temporary, `${JSON.stringify(state, null, 2)}\n`);
  renameSync(temporary, statePath);
}

function readStdin() {
  return new Promise((resolve) => {
    let input = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => { input += chunk; });
    process.stdin.on('end', () => resolve(input));
  });
}

function sleep(ms) {
  return new Promise((resolve) => { setTimeout(resolve, ms); });
}

function redactedPlan(options, accountId) {
  return {
    endpoint: `${process.env.CLOUDFLARE_AI_BASE_URL ?? 'https://api.cloudflare.com/client/v4'}/accounts/${accountId}/ai/v1/chat/completions`,
    model: options.model,
    gateway: options.gateway ?? '(direct, no gateway)',
    maxOutputTokens: options.maxOutputTokens,
    maxRequestsPerDay: options.maxRequestsPerDay,
    minIntervalMs: options.minIntervalMs,
    statePath: path.relative(repoRoot, options.statePath),
    token: '(redacted)',
  };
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

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;

  if (!accountId || !token) {
    console.error('CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN are required.');
    console.error('Create a least-privilege token with Workers AI access; do not commit it.');
    process.exit(2);
  }
  if (!options.model) {
    console.error('CLOUDFLARE_AI_MODEL or --model is required.');
    process.exit(2);
  }
  if (!Number.isFinite(options.temperature) || options.temperature < 0 || options.temperature > 2) {
    console.error('--temperature must be between 0 and 2.');
    process.exit(2);
  }
  if (!Number.isFinite(options.maxOutputTokens) || options.maxOutputTokens < 1) {
    console.error('--max-output-tokens must be a positive number.');
    process.exit(2);
  }
  if (!Number.isFinite(options.maxRequestsPerDay) || options.maxRequestsPerDay < 1) {
    console.error('--max-requests-per-day must be a positive number.');
    process.exit(2);
  }

  if (options.dryRun) {
    console.log(JSON.stringify(redactedPlan(options, accountId), null, 2));
    return;
  }

  const state = loadState(options.statePath);
  if (state.count >= options.maxRequestsPerDay) {
    console.error(`Local daily budget reached (${state.count}/${options.maxRequestsPerDay}).`);
    console.error('Raise --max-requests-per-day deliberately, or wait for the UTC reset.');
    process.exit(3);
  }

  const wait = Math.max(0, options.minIntervalMs - (Date.now() - state.lastRequestAt));
  if (wait > 0) {
    console.error(`Local rate limit: waiting ${wait}ms before the next request.`);
    await sleep(wait);
  }

  const prompt = await readStdin();
  if (!prompt.trim()) {
    console.error('No prompt received on stdin.');
    process.exit(2);
  }

  const baseUrl = process.env.CLOUDFLARE_AI_BASE_URL ?? 'https://api.cloudflare.com/client/v4';
  const endpoint = `${baseUrl.replace(/\/$/, '')}/accounts/${accountId}/ai/v1/chat/completions`;
  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
  if (options.gateway) headers['cf-aig-gateway-id'] = options.gateway;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: options.model,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: options.maxOutputTokens,
      temperature: options.temperature,
      stream: false,
      options: { rejectIfBusy: true },
    }),
  });

  const text = await response.text();
  let payload;
  try { payload = JSON.parse(text); } catch { payload = null; }

  state.count += 1;
  state.lastRequestAt = Date.now();
  saveState(options.statePath, state);

  if (!response.ok) {
    console.error(`Cloudflare request failed: HTTP ${response.status}`);
    if (response.status === 429) {
      console.error('Rate limited by Cloudflare. Do not retry in a loop; wait and lower the budget.');
    }
    const message = payload?.errors?.[0]?.message ?? payload?.error?.message ?? text.slice(0, 300);
    console.error(String(message));
    process.exit(1);
  }

  const content = payload?.choices?.[0]?.message?.content
    ?? payload?.result?.response
    ?? payload?.response;
  if (typeof content !== 'string' || !content.trim()) {
    console.error('Cloudflare returned no text content.');
    process.exit(1);
  }

  process.stdout.write(`${content.trim()}\n`, () => process.exit(0));
}

main().catch((error) => {
  console.error(error.stack ?? error.message);
  process.exit(1);
});
