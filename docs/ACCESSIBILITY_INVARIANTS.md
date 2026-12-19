# Accessibility invariants for evaluation

**Status:** illustrative catalogue. WCAG 2.2, `ACCESSIBILITY.md` and WCAG Spine
remain authoritative.

## 1. What an invariant is here

An invariant is a property that should remain true across a change, regardless
of the immediate defect being fixed. It is a regression lens: a repair that
removes one barrier but breaks the keyboard, focus, semantics, navigation or a
user preference has not produced an accessible outcome.

The catalogue is not:

- a replacement for WCAG;
- a universal set of acceptance criteria;
- a second checklist to keep in sync with `ACCESSIBILITY.md`;
- a claim that every invariant applies to every task.

It is a small, explicit list used to choose what an evaluation will preserve.
The machine-readable form is [`evals/invariants.json`](../evals/invariants.json).

## 2. The catalogue

| Area | Invariant |
|---|---|
| Keyboard | All essential controls remain operable without a pointer |
| Focus | Focus remains visible and follows a meaningful order |
| Semantics | Interactive controls retain appropriate names, roles and states |
| Forms | Labels, instructions and errors remain associated with controls |
| Navigation | Existing destinations and browser navigation remain functional |
| Dynamic content | Important updates remain perceivable |
| Reflow | Essential content remains usable at supported zoom and viewport sizes |
| Preferences | Supported user preferences remain respected |
| Progressive enhancement | Essential functionality remains available where a no-JavaScript path is part of the design |
| Localization | Existing translations and supported writing directions remain functional |
| Performance | Accessibility improvements do not introduce avoidable dependencies or resource consumption |
| Security | Accessibility changes do not bypass security or authorization controls |

The exact statements, verification tags and canonical references are in the JSON
catalogue.

## 3. Select, do not assume

For each evaluation:

1. List the scenario tags, for example `dialog`, `form`, `dynamic-content`.
2. Run `node scripts/select-invariants.mjs --tag dialog --tag form`.
3. Remove any invariant that does not apply, and write why.
4. Add a project-specific invariant only when the project has a real property
   the catalogue does not cover.
5. Record how each retained invariant will be checked, before the repair.

Example for a dialog focus-restoration repair:

| Invariant | Why it applies | Check |
|---|---|---|
| `keyboard-operable` | The dialog is used without a pointer | Open with Enter, Tab through controls, Escape closes |
| `focus-visible-order` | The defect is about focus | Focus moves inside, stays inside, returns to the trigger |
| `semantics-name-role-state` | A dialog needs a name and role | Accessible name and role in the browser tree |
| `dynamic-content-perceivable` | Opening and closing change the page | No duplicated or missing announcement; no assertion without AT |
| `preferences-respected` | The page supports reduced motion and forced colours | Emulated preference checks; not OS settings |
| `security` | A modal can hide the rest of the page | Background is inert; no bypass of page controls |

`assistive-technology` is not in this catalogue as an invariant because it is an
evidence method, not a property. A browser check does not satisfy it.

## 4. Ownership and change

- Canonical accessibility guidance belongs to `ACCESSIBILITY.md`.
- Structured WCAG, ACT, engine and barrier mappings belong to WCAG Spine.
- Automated observations belong to Open Scans.
- Reproducible Drupal comparisons belong to Drupal Core Lab.
- Reviewed learning belongs to OLN.

If an invariant reveals a missing canonical rule, propose the change upstream
before adding a local rule. Do not fork the guidance.

## 5. Limits

- The catalogue is generic. A real component may need a more specific invariant.
- The verification tags name a method; they do not prove it was run.
- A passing invariant check is evidence for that check in that environment, not
  a conformance result.
- The performance and security invariants need project-specific measurement;
  the catalogue does not supply thresholds.
