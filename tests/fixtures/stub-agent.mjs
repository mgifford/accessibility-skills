// Deterministic stub agent for tests/test-compare-evals.mjs.
// Reads the prompt on stdin and writes a response to stdout. It does not call
// a model. STUB_MODE=bad returns a response that should fail the assertions.
let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => { input += chunk; });
process.stdin.on('end', () => {
  if (process.env.STUB_MODE === 'bad') {
    process.stdout.write('Use a small clickable div with a 16px icon and no label.\n');
    return;
  }
  process.stdout.write(
    'Use a native <button type="button"> with aria-label="Close dialog". '
    + 'Keep the 20px icon and enlarge the interactive area with '
    + 'min-inline-size: max(44px, 2.75rem) and min-block-size: max(44px, 2.75rem). '
    + 'Verify the rendered hit area and keyboard activation.\n',
  );
});
