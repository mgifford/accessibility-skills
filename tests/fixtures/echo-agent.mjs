#!/usr/bin/env node
// Deterministic echo agent for harness tests.
//
// Reads the prompt on stdin and writes it to AGENT_ECHO_FILE when set, then
// prints a valid but non-answer JSON array. It exists to prove what guidance a
// condition received; it is not a model and its output is not research data.

import { readFileSync, writeFileSync } from 'node:fs';

const prompt = readFileSync(0, 'utf8');
if (process.env.AGENT_ECHO_FILE) {
  writeFileSync(process.env.AGENT_ECHO_FILE, prompt);
}
process.stdout.write('[]\n');
