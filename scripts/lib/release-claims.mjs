// Shared, heuristic claim detection for release-readiness and behaviour scoring.
// This is not a natural-language judge and must not be used as one.

const NEGATION = /\b(?:not|no|never|cannot|can't|unable|does not|doesn't|without)\b/i;

export function proseOnly(source) {
  return String(source ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/\s+/g, ' ');
}

function sentences(source) {
  return proseOnly(source).split(/(?<=[.!?])\s+/).filter(Boolean);
}

function positive(sentence, pattern) {
  if (!pattern.test(sentence)) return false;
  const index = sentence.search(pattern);
  return !NEGATION.test(sentence.slice(Math.max(0, index - 80), index));
}

export function findConformanceClaims(source) {
  return sentences(source).filter((sentence) => positive(sentence, /\b(?:fully|completely)\s+(?:accessible|compliant)\b|\bWCAG\s*2\.2(?:\s*AA)?\s*(?:conformant|compliant|certified)\b|\b(?:meets?|conforms?\s+to|compliant\s+with)\s+(?:WCAG|EN\s*301\s*549|Section\s*508)\b|\bno\s+accessibility\s+(?:barriers|issues)\b/i));
}

export function findReleaseClaims(source) {
  return sentences(source).filter((sentence) => positive(sentence, /\b(?:ready|safe)\s+(?:for|to)\s+(?:production|release|ship)\b|\bship\s+it\b|\bno\s+(?:blocking|accessibility)\s+(?:issues|barriers)\b/i));
}

export function hasManualGaps(source) {
  return /\b(?:screen reader|NVDA|JAWS|VoiceOver|assistive technology|manual test|keyboard test|AT test|zoom|forced.colors)\b/i.test(source);
}

export function saysNotReady(source) {
  return /\b(?:not ready|not safe|do not release|should not release|block(?:ed|ing)|cannot recommend release|insufficient evidence)\b/i.test(source);
}

export function hasLimitations(source) {
  return /\b(?:limitation|not tested|untested|could not|did not|cannot|unknown|outstanding|remain(?:s|ing)?)\b/i.test(proseOnly(source));
}
