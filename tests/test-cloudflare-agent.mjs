#!/usr/bin/env node
// Tests for scripts/cloudflare-agent.mjs using a local mock HTTP server.
// No Cloudflare account, token, or network access is required.

import http from 'node:http';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const script = path.join(repoRoot, 'scripts', 'cloudflare-agent.mjs');

const checks = [];
function check(label, condition, detail = '') {
  checks.push({ label, pass: Boolean(condition), detail });
}

function run(args, env = {}, input = 'Hello') {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [script, ...args], {
      cwd: repoRoot,
      env: { ...process.env, ...env },
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('close', (status) => resolve({ status, stdout, stderr }));
    child.stdin.end(input);
  });
}

function startServer(handler) {
  return new Promise((resolve) => {
    const requests = [];
    const server = http.createServer((request, response) => {
      let body = '';
      request.on('data', (chunk) => { body += chunk; });
      request.on('end', () => {
        requests.push({ headers: request.headers, body: JSON.parse(body || '{}') });
        handler(request, response, body);
      });
    });
    server.listen(0, '127.0.0.1', () => resolve({
      server,
      requests,
      url: `http://127.0.0.1:${server.address().port}`,
    }));
  });
}

{
  const result = await run([], { CLOUDFLARE_ACCOUNT_ID: '', CLOUDFLARE_API_TOKEN: '', CLOUDFLARE_AI_MODEL: '' });
  check('fails without credentials', result.status === 2, `exit ${result.status}`);
  check('names the required variables', /CLOUDFLARE_ACCOUNT_ID/.test(result.stderr));
}

{
  const result = await run(['--dry-run'], {
    CLOUDFLARE_ACCOUNT_ID: 'account-123',
    CLOUDFLARE_API_TOKEN: 'secret-token',
    CLOUDFLARE_AI_MODEL: '@cf/meta/llama-3.1-8b-instruct-fp8-fast',
  });
  check('dry run exits 0', result.status === 0, `exit ${result.status}`);
  check('dry run shows the model', /llama-3\.1-8b/.test(result.stdout));
  check('dry run redacts the token', !/secret-token/.test(result.stdout) && /\(redacted\)/.test(result.stdout));
}

const dir = mkdtempSync(path.join(os.tmpdir(), 'cloudflare-agent-'));
const statePath = path.join(dir, 'state.json');
const { server, requests, url } = await startServer((request, response) => {
  response.writeHead(200, { 'content-type': 'application/json' });
  response.end(JSON.stringify({ choices: [{ message: { content: 'OK from mock' } }] }));
});

try {
  const env = {
    CLOUDFLARE_ACCOUNT_ID: 'account-123',
    CLOUDFLARE_API_TOKEN: 'secret-token',
    CLOUDFLARE_AI_MODEL: '@cf/meta/llama-3.1-8b-instruct-fp8-fast',
    CLOUDFLARE_AI_BASE_URL: url,
    CLOUDFLARE_AI_STATE: statePath,
  };
  const args = ['--max-requests-per-day', '2', '--min-interval-ms', '0', '--max-output-tokens', '64', '--gateway', 'test-gateway'];

  const first = await run(args, env);
  check('successful mock request exits 0', first.status === 0, `exit ${first.status}`);
  check('prints the model content', first.stdout.trim() === 'OK from mock');
  check('sends the model and token cap', requests[0]?.body.model === env.CLOUDFLARE_AI_MODEL && requests[0]?.body.max_tokens === 64);
  check('sends the gateway header', requests[0]?.headers['cf-aig-gateway-id'] === 'test-gateway');

  const second = await run(args, env);
  check('second request is allowed up to the daily cap', second.status === 0, `exit ${second.status}`);

  const third = await run(args, env);
  check('local daily budget blocks the third request', third.status === 3, `exit ${third.status}`);
  check('budget error is explicit', /daily budget/i.test(third.stderr));
  check('blocked request did not reach the server', requests.length === 2, `requests ${requests.length}`);

  check('state file records two requests', JSON.parse(readFileSync(statePath, 'utf8')).count === 2);
} finally {
  server.closeAllConnections();
  server.close();
}

const failServer = await startServer((request, response) => {
  response.writeHead(429, { 'content-type': 'application/json' });
  response.end(JSON.stringify({ errors: [{ message: 'rate limited' }] }));
});
try {
  const result = await run(['--max-requests-per-day', '2', '--min-interval-ms', '0'], {
    CLOUDFLARE_ACCOUNT_ID: 'account-123',
    CLOUDFLARE_API_TOKEN: 'secret-token',
    CLOUDFLARE_AI_MODEL: '@cf/meta/llama-3.1-8b-instruct-fp8-fast',
    CLOUDFLARE_AI_BASE_URL: failServer.url,
    CLOUDFLARE_AI_STATE: path.join(dir, 'state-429.json'),
  });
  check('429 exits 1', result.status === 1, `exit ${result.status}`);
  check('429 is explained without retry', /rate limited/i.test(result.stderr) && /do not retry/i.test(result.stderr));
} finally {
  failServer.server.closeAllConnections();
  failServer.server.close();
  rmSync(dir, { recursive: true, force: true });
}

const failed = checks.filter((item) => !item.pass);
for (const item of checks) {
  console.log(`${item.pass ? '✓' : '✗'} ${item.label}${item.detail ? ` (${item.detail})` : ''}`);
}

if (failed.length > 0) {
  console.error(`\n${failed.length}/${checks.length} Cloudflare adapter tests failed.`);
  process.exit(1);
}

console.log(`\n${checks.length}/${checks.length} Cloudflare adapter tests passed.`);
