# Record a Goose Sighting planted defects

This lab evaluates whether engines catch the accessibility problems that were
deliberately added to the Record a Goose Sighting pages. It does not treat every
engine finding as a false positive.

## Source of truth

The upstream issue inventory is
[`docs/original-goose-issues.json`](https://github.com/mgifford/record-a-goose-sighting/blob/main/docs/original-goose-issues.json).
It currently documents 19 issues across the start, geese-liked, goose-type,
check-your-answers and end pages. The manifest records, for each issue, the page,
route, title, WCAG mapping and whether the upstream author considers it
automatically detectable.

This repository does **not** copy that issue text. It stores a fingerprint
sidecar and an optional occurrence overlay.

| Artifact | Purpose |
|---|---|
| [`fingerprints.json`](./fingerprints.json) | Canonical `a11y/pattern/v1` and `a11y/occurrence/v1` fingerprints for every issue occurrence. |
| [`overrides.json`](./overrides.json) | Local occurrence enrichment; currently splits `check-hidden-change-text` into its two Change links. |
| [`observations.example.json`](./observations.example.json) | Illustrative reduced observations, not a real scan. |
| [`scripts/fingerprint-planted-defects.mjs`](../../../scripts/fingerprint-planted-defects.mjs) | Computes or verifies the fingerprints with the canonical implementation. |
| [`scripts/evaluate-planted-defects.mjs`](../../../scripts/evaluate-planted-defects.mjs) | Compares observations with the planted issues. |

## Fingerprint profile

The fingerprints use the stable profiles owned by
[ACCESSIBILITY.md](https://github.com/mgifford/ACCESSIBILITY.md/tree/main/examples/fingerprints):

- `a11y/pattern/v1` for the rule + locator pattern;
- `a11y/occurrence/v1` for the pattern + route occurrence.

The rule namespace is `project` and the rule ID is `goose/<issue-id>`. The
locator is a project-owned component-state key derived from the page and issue
ID. The target scope is the
`https://github.com/mgifford/record-a-goose-sighting` repository. The occurrence
location is the page route.

Fingerprints are **not** computed from engine rule IDs, WCAG mappings, severity,
dates, themes or browser versions. Those are evidence and mapping metadata, not
identity. The fingerprint sidecar records the upstream issues file hash and the
canonical profile revision so a stale sidecar is visible.

The hidden Change text has two occurrences, so it has two pattern fingerprints
and two occurrence fingerprints. The other issues have one occurrence each:
19 issues, 20 occurrences.

Regenerate with local checkouts:

```bash
node scripts/fingerprint-planted-defects.mjs \
  --issues ../record-a-goose-sighting/docs/original-goose-issues.json \
  --source-file docs/original-goose-issues.json \
  --canonical ../ACCESSIBILITY.md
```

The script resolves the issues repository revision from the checkout
automatically. Pass `--repository-revision <full-sha>` only when you need to
override it. Do not paste `/path/to` or `<sha>` literally; zsh treats `<sha>` as
input redirection.

Verify the committed sidecar without writing:

```bash
node scripts/fingerprint-planted-defects.mjs \
  --issues ../record-a-goose-sighting/docs/original-goose-issues.json \
  --source-file docs/original-goose-issues.json \
  --canonical ../ACCESSIBILITY.md --check
```

The script imports the canonical `examples/fingerprints/fingerprint-core.mjs`.
It does not maintain a second implementation. If a checkout is missing it fails
clearly and writes nothing.

If the checkouts are not present:

```bash
gh repo clone mgifford/record-a-goose-sighting ../record-a-goose-sighting
gh repo clone mgifford/ACCESSIBILITY.md ../ACCESSIBILITY.md
```

## Evaluate engines

```bash
node scripts/evaluate-planted-defects.mjs \
  --issues ../record-a-goose-sighting/docs/original-goose-issues.json \
  --observations evals/labs/record-a-goose-sighting/observations.example.json
```

The example observations produce:

```text
Planted: 19 · automatable: 4 · caught: 4 · missed: 0
not automatable: 15 · signal missing: 0 · unexpected: 0 · unplanned: 1
```

Replace `--observations` with a real Open Scans artifact when one is available.
The evaluator accepts an Open Scans `a11y-observation/1` artifact or a reduced
object with an `observations` array. Only `failed` and `cantTell` observations
are considered. The evaluator now rejects placeholder paths and missing files
with a clear message.

Statuses:

| Status | Meaning |
|---|---|
| `caught` | An automatable planted issue matched a failed observation. |
| `missed` | An automatable planted issue has a signal but no failed observation. |
| `not-automatable` | The upstream manifest marks the issue as not automatically detectable; no signal exists, so it is not a miss. |
| `signal-missing` | The manifest says the issue is automatable but no engine signal is defined. Needs a mapping. |
| `unexpected-detection` | An observation matched a manual issue through a local signal. Review whether it is a real detection or an engine false positive. |
| `needs-review` | A matched observation returned `cantTell`. |
| `unplanned` | A failed observation did not match any planted issue. Highlighted, not counted as a false positive. |

The upstream manifest currently marks four issues automatable:

- `geese-empty-title` — axe `document-title`;
- `geese-low-contrast` — axe `color-contrast`;
- `check-heading-order` — axe `heading-order`;
- `end-gif-alt` — axe `image-alt`.

The other 15 are manual-only by the upstream author's assessment. An engine that
flags one of them is not evidence that the planted issue was caught; it is
unplanned until a local signal and a real target match are added.

## Local signals

Add a JSON array with `--signals` to map additional engine rules to issues:

```json
[
  {
    "issueId": "start-image-filename-alt",
    "engine": "axe-core",
    "ruleId": "image-alt",
    "expected": false
  }
]
```

Use `expected: false` when the signal is a suspected false-positive pattern, not
a planted automation target. The evaluator then reports `unexpected-detection`
instead of `caught`.

## Limits

- The evaluator matches by route + engine rule. It does not yet match by
  selector, so two issues on the same route with the same engine rule would be
  ambiguous.
- The upstream issue manifest has no selectors. The local occurrence overlay adds
  selectors for the hidden Change links, but they are not part of the
  fingerprint identity.
- The canonical component-state normalization is an identity value chosen by
  this project. It is stable for these issue IDs but is not a general component
  matcher.
- `not-automatable` is not a pass and not a miss; it means the available engine
  signals cannot establish the issue.
- Unplanned findings may be real barriers, scanner noise, or issues outside the
  planted set. Review them separately.
- Fingerprints identify planted occurrences, not engine findings or human
  findings.
