# Real Model Execution

This document sets up the provider-neutral `scripts/compare-evals.mjs` harness
with a real model, using the DSH headless agent that is already installed on this
machine.

The harness remains provider-neutral: the only requirement is a command that
reads the prompt on stdin and writes the response to stdout. `dsh-agent.sh` is
one adapter, not part of the harness contract.

## Verified path

A smoke run on 2026-12-09 completed one condition and one eval:

```bash
node scripts/compare-evals.mjs \
  --manifest evals/ACCESSIBILITY-general/evals.json \
  --eval-id 4 \
  --condition A \
  --agent-cmd "scripts/dsh-agent.sh" \
  --out-dir reports/agent-runs/harness-smoke3 \
  --model "deepseek-flash" \
  --harness "DSH 0.2.2-rc.5 headless read-only"
```

Result: `completed`, 25.6 seconds, 100% on the stored-response assertions. This
proves the execution path works. It is **not** an effectiveness comparison: one
condition, one eval, no repeats, and stored-response assertions only.

For a lower-cost Workers AI path with AI Gateway rate limiting, see
[Cloudflare Model Execution](./CLOUDFLARE_MODEL_EXECUTION.md). The rest of this
document uses the DeepSeek headless adapter.

## One-time setup

1. Export the model key in the shell. Do not put it in a repository file:

   ```bash
   export DEEPSEEK_API_KEY="..."
   ```

2. Choose a writable DSH home. The default is `$HOME/.dsh`:

   ```bash
   export DSH_HOME="$HOME/.dsh"
   ```

3. Create the headless profile once:

   ```bash
   export DSH_BIN="/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh"
   "$DSH_BIN" --profile headless --help
   ```

   On another install, set `DSH_BIN` to the `dsh` executable.

4. Verify:

   ```bash
   printf 'Reply with exactly OK. Do not use tools.\n' | scripts/dsh-agent.sh
   ```

## What the launcher does

`scripts/dsh-agent.sh`:

- requires `DEEPSEEK_API_KEY` and a headless profile;
- runs the agent in `--permission-mode read-only`;
- sets `--approval-policy never`;
- prepends a short instruction not to use tools, run commands, or create files;
- forwards the harness prompt on stdin and the answer on stdout.

The read-only mode and preamble reduce the chance that an evaluation run modifies
the repository or spends its budget exploring. Review every output anyway.

## Security

- The key is read from the environment only. The launcher never prints, copies,
  or commits it.
- Do not add `DEEPSEEK_API_KEY` to `.env` files, shell history, CI logs, or the
  repository.
- Rotate the key if it is exposed. A key pasted into a chat or terminal can leak
  through transcripts.
- The headless profile and session data live outside the repository under
  `DSH_HOME`.
- Raw model outputs under `reports/agent-runs/` are gitignored; publish an agreed
  subset deliberately.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `MISSING_CREDENTIAL` or no API key | Export `DEEPSEEK_API_KEY` in the calling shell. |
| `DSH headless profile not found` | Run `"$DSH_BIN" --profile headless --help` once. |
| CLI not executable | Set `DSH_BIN` to the correct path. |
| Run times out | Increase `--timeout-ms`; confirm the no-tools preamble is present. |
| Agent writes files | Keep `--permission-mode read-only`; do not remove the preamble. |
| Wrong model | Set `--model` and `--harness` to the actual values; the harness does not verify them. |

## Running a real comparison

Start with one condition and one eval, then expand:

```bash
node scripts/compare-evals.mjs \
  --manifest evals/ACCESSIBILITY-general/evals.json \
  --eval-id 4 \
  --condition A,D \
  --skill touch-pointer --skill keyboard \
  --agent-cmd "scripts/dsh-agent.sh" \
  --model "deepseek-flash" \
  --harness "DSH 0.2.2-rc.5 headless read-only" \
  --out-dir reports/agent-runs/real-comparison-1
```

Record the model, harness, conditions, repetitions, prompt hashes, assertion
scores, and limitations. Do not describe a passing assertion score as evidence
that the skills improve accessibility outcomes.

## Limits

- The launcher is a convenience adapter, not a supported DSH API contract; a DSH
  upgrade may change the CLI flags.
- The headless profile is minimal. Tool availability, context limits, and model
  routing can differ from the interactive web app.
- Read-only mode and the no-tools instruction are safeguards, not guarantees.
- The harness still checks saved wording, not rendered behavior. Pair a real run
  with rendered tests, manual review, and assistive-technology evidence.
