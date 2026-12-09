#!/usr/bin/env bash
# Real model-execution launcher for scripts/compare-evals.mjs.
#
# Reads the task prompt on stdin and forwards it to a read-only DSH headless
# agent. It does not read, print, or store credentials: DEEPSEEK_API_KEY must be
# exported by the caller.
#
# One-time setup:
#   export DEEPSEEK_API_KEY=...
#   export DSH_HOME="$HOME/.dsh"          # or another writable DSH home
#   "$DSH_BIN" --profile headless --help  # creates the headless profile
#
# Usage with the comparison harness:
#   node scripts/compare-evals.mjs ... --agent-cmd "scripts/dsh-agent.sh"
set -euo pipefail

DSH_BIN="${DSH_BIN:-/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh}"
DSH_HOME="${DSH_HOME:-$HOME/.dsh}"
export DSH_HOME

if [[ ! -x "$DSH_BIN" ]]; then
  echo "DSH CLI not found or not executable: $DSH_BIN" >&2
  echo "Set DSH_BIN to the dsh executable." >&2
  exit 2
fi

if [[ -z "${DEEPSEEK_API_KEY:-}" ]]; then
  echo "DEEPSEEK_API_KEY is not set." >&2
  echo "Export it in the calling environment; do not commit it." >&2
  exit 2
fi

if [[ ! -d "$DSH_HOME/profiles/headless" ]]; then
  echo "DSH headless profile not found under $DSH_HOME." >&2
  echo "Run once: $DSH_BIN --profile headless --help" >&2
  exit 2
fi

# Keep the agent text-only. Read-only mode blocks writes; the preamble asks it
# not to spend the run exploring. Review every output regardless.
{
  printf 'Do not use tools, run commands, or create files. Answer the task inline in text.\n\n'
  cat
} | "$DSH_BIN" --profile headless --permission-mode read-only --approval-policy never -
