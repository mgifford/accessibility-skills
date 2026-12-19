#!/usr/bin/env node
// Deterministic stub for engineering scenario runner tests.
// Reads the prompt, writes a minimal HTML document, and records the prompt
// length so a test can prove the prompt reached the command.

import { readFileSync } from 'node:fs';

const prompt = readFileSync(0, 'utf8');
process.stdout.write(`Prompt bytes: ${Buffer.byteLength(prompt)}\n\n\`\`\`html\n<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>Stub</title></head><body><main><h1>Stub scenario</h1></main></body></html>\n\`\`\`\n`);
