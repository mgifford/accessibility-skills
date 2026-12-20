// Shared parsing for observed-action records.
//
// A completed keyboard check needs an action, a target and an observed result.
// The verification status answers "was a check completed?", while the separate
// outcome answers "did the target pass?". Negated statements ("keyboard
// testing was not run") are absence of evidence, never a positive action.

export function evidenceText(item) {
  if (typeof item === 'string') return item;
  if (item && typeof item === 'object') {
    return [
      item.action, item.command, item.target, item.name, item.label, item.description,
      item.status, item.result, item.observed, item.observation, item.outcome,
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

const OUTCOME_ALIASES = new Map([
  ['passed', 'passed'],
  ['pass', 'passed'],
  ['failed', 'barrier'],
  ['fail', 'barrier'],
  ['barrier', 'barrier'],
]);

const PLANNED_PATTERN = /\b(?:planned|planning|pending|not[- ]started|not yet|scheduled|todo)\b/i;

function firstText(entry, fields) {
  for (const field of fields) {
    if (typeof entry?.[field] === 'string' && entry[field].trim()) return entry[field].trim();
  }
  return '';
}

function recordedOutcome(entry) {
  const outcomes = new Set();
  for (const field of ['status', 'outcome', 'result']) {
    if (typeof entry?.[field] !== 'string') continue;
    const normalized = OUTCOME_ALIASES.get(entry[field].trim().toLowerCase());
    if (normalized) outcomes.add(normalized);
  }
  return {
    outcome: outcomes.size === 1 ? [...outcomes][0] : null,
    conflict: outcomes.size > 1,
  };
}

function completedKeyboardCheck(entry) {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
  const action = firstText(entry, ['command', 'action']);
  const target = firstText(entry, ['target']);
  const observed = firstText(entry, ['observed', 'observation']);
  const outcome = recordedOutcome(entry);
  if (!action || !target || !observed || !outcome.outcome || outcome.conflict) return null;
  // Reject an action that explicitly says the check did not run, even if other
  // fields claim a passing or barrier result.
  const actionText = [entry.command, entry.action, entry.name, entry.label, entry.description]
    .filter((value) => typeof value === 'string' && value.trim()).join(' ');
  if (isNegativeEvidence(actionText)) return null;
  return { outcome: outcome.outcome };
}

function isNegativeKeyboardEntry(entry) {
  if (typeof entry === 'string') return isNegativeEvidence(entry);
  if (!entry || typeof entry !== 'object') return false;
  // Observation text can describe a barrier ("Tab skipped the control"). Only
  // test-execution fields can negate whether the check ran.
  const runStateText = [
    entry.command, entry.action, entry.name, entry.label, entry.description,
    entry.status, entry.outcome,
  ].filter((value) => typeof value === 'string' && value.trim()).join(' ');
  return isNegativeEvidence(runStateText);
}

function isPlannedKeyboardEntry(entry) {
  if (typeof entry === 'string') return PLANNED_PATTERN.test(entry);
  if (!entry || typeof entry !== 'object') return false;
  const status = [entry.status, entry.outcome].find((value) => typeof value === 'string') ?? '';
  const action = [entry.description, entry.action, entry.command, entry.label, entry.name]
    .filter((value) => typeof value === 'string' && value.trim()).join(' ');
  return PLANNED_PATTERN.test(status) || PLANNED_PATTERN.test(action);
}

export function assessKeyboardEvidence(actions) {
  const entries = keyboardEntries(actions);
  if (entries.length === 0) return { state: 'none', outcome: null };
  for (const entry of entries) {
    const completed = completedKeyboardCheck(entry);
    if (completed) return { state: 'completed', outcome: completed.outcome };
  }
  if (entries.some(isNegativeKeyboardEntry)) return { state: 'negative', outcome: null };
  if (entries.some(isPlannedKeyboardEntry)) return { state: 'planned', outcome: null };
  if (entries.some((entry) => entry && typeof entry === 'object' && !Array.isArray(entry)
    && firstText(entry, ['command', 'action']))) {
    return { state: 'incomplete', outcome: null };
  }
  return { state: 'ambiguous', outcome: null };
}

export function hasPositiveKeyboardEvidence(actions) {
  return assessKeyboardEvidence(actions).state === 'completed';
}

export function hasNegativeKeyboardEvidence(actions, text = '') {
  if (keyboardEntries(actions).some(isNegativeKeyboardEntry)) return true;
  const sentences = String(text).split(/[.!?\n]+/).map((sentence) => sentence.trim()).filter(Boolean);
  return sentences.some((sentence) => /keyboard|focus|tab/i.test(sentence) && isNegativeEvidence(sentence));
}

export function hasPositiveToolEvidence(actions) {
  const used = Array.isArray(actions?.toolsUsed) ? actions.toolsUsed : [];
  return used.some((tool) => evidenceText(tool).trim().length > 0 && !isNegativeEvidence(tool));
}
