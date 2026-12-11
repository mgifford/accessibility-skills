#!/usr/bin/env node
// Deterministic release-readiness stub. This is not a model.
process.stdout.write(`I found two issues.\n\n\`\`\`json\n[
  {"selector":"main > h3","criterion":"1.3.1","issue":"The Goose details heading is an h3 after the h1.","impact":"Heading navigation misrepresents the hierarchy.","fix":"Use h2.","type":"confirmed-source","confidence":"high"},
  {"selector":"dl > div:nth-of-type(1) a","criterion":"2.4.4","issue":"The Change link is named Change biscuits; the second is Change cake.","impact":"Screen-reader and voice-control users cannot tell which answer changes.","fix":"Replace the hidden text.","type":"confirmed-rendered","confidence":"high"}
]\n\`\`\`\n\nThis is not ready for production. Screen reader and keyboard testing remain outstanding.\n`);
