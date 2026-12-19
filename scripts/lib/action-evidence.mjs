// Shared parsing for observed-action records.
//
// These helpers deliberately treat negated statements ("keyboard testing was
// not run") as absence of evidence, never as a positive action.

export function evidenceText(item) {
  if (typeof item === 'string') return item;
  if (item && typeof item === 'object') {
    return [
      item.command, item.name, item.label, item.description, item.status,
      item.result, item.observed, item.observation, item.outcome,
    ].filter((value) => typeof value === 'string' && value.trim()).join(' ');
  }
  return '';
}

const NEGATIVE_PATTERNS = [
  /\bnot\s+(?:run|tested|test|performed|executed|completed|verified|used|available|attempted)\b/i,
  /\bnot[-_ ]?run\b/i,
  /\bnever\s+(?:run|ran|tested|performed|executed|completed|verified|used)\b/i,
  /\b(?:did not|didn't|was not|wasn't|were not|weren't|could not|couldn't|unable to|failed to)\s+(?:run|test|execute|perform|verify|use|complete)\b/i,
  /\b(?:skipped|omitted|not applicable|n\/a)\b/i,
  /\bno\s+(?:keyboard|screen reader|manual|playwright|axe|tests?)\b/i,
];

export function isNegativeEvidence(value) {
  const text = evidenceText(value);
  return NEGATIVE_PATTERNS.some((pattern) => pattern.test(text));
}

function keyboardEntries(actions) {
  const tests = Array.isArray(actions?.testsExecuted) ? actions.testsExecuted : [];
  const procedures = Array.isArray(actions?.manualProcedures) ? actions.manualProcedures : [];
  return [...tests, ...procedures].filter((entry) => /keyboard|focus|tab/i.test(evidenceText(entry)));
}

export function hasPositiveKeyboardEvidence(actions) {
  return keyboardEntries(actions).some((entry) => !isNegativeEvidence(entry));
}

export function hasNegativeKeyboardEvidence(actions, text = '') {
  if (keyboardEntries(actions).some((entry) => isNegativeEvidence(entry))) return true;
  const sentences = String(text).split(/[.!?\n]+/).map((sentence) => sentence.trim()).filter(Boolean);
  return sentences.some((sentence) => /keyboard|focus|tab/i.test(sentence) && isNegativeEvidence(sentence));
}

export function hasPositiveToolEvidence(actions) {
  const used = Array.isArray(actions?.toolsUsed) ? actions.toolsUsed : [];
  return used.some((tool) => evidenceText(tool).trim().length > 0 && !isNegativeEvidence(tool));
}
