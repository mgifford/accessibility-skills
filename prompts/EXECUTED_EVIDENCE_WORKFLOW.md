# Executed-evidence workflow (evaluation guidance)

This is guidance supplied to an agent in a controlled evaluation. It is not a
skill, a standard, or a claim that following it produces an accessible result.
It describes a working method: establish what is true by executing the smallest
relevant check, and keep the claim no stronger than the evidence.

## Before changing anything

1. **Pin the starting state.** Record the revision or file hashes, the working
   tree state, and the environment (browser, runtime, dependency versions) that
   the observation depends on.
2. **Reproduce the problem if it can be reproduced.** State the starting state,
   the interaction sequence, what you expected, what happened, and where. If the
   problem cannot be executed in the available environment, say so and treat the
   finding as static or suspected, not reproduced.
3. **Write down the acceptance criteria** in observable terms before editing.
   Include the behaviour that must be preserved, not only the defect to remove.
4. **Select the invariants that apply.** Examples: keyboard operability, visible
   focus and order, names/roles/states, form associations, navigation, dynamic
   updates, reflow, user preferences, localization, performance, security.
   Remove invariants that genuinely do not apply and say why.

## While changing

- Make the smallest change that addresses the observed cause.
- Prefer native platform behaviour and existing project conventions.
- Do not add a dependency or ARIA unless the native option cannot meet the
  requirement.
- Keep the change inside the agreed scope. Note anything outside it instead of
  fixing it silently.

## After changing

1. Run the same checks under the same conditions as the starting observation.
2. Run the functional checks for the surrounding behaviour, not only the
   repaired path.
3. **Test the test.** If you wrote a regression test, confirm that it fails when
   the intended defect is present and passes when the repair is present. A test
   that passes both ways is not evidence. A failure caused by a missing
   dependency, a navigation error or an unrelated timeout does not count as
   detecting the defect.
4. Record regressions and unresolved limitations. Keep failures visible.

## Reporting

Classify each statement by the evidence behind it:

- **suspected** — a hypothesis;
- **static** — visible in source, markup, CSS or configuration;
- **automated** — a rule-based tool reported it within a stated scope;
- **reproduced** — you executed the interaction and observed expected and actual
  behaviour in a named environment;
- **human-verified** — a person examined the evidence and recorded a verdict;
- **assistive-technology** — a named AT, version, browser and OS were used;
- **disabled-user research** — a study with disabled participants.

Do not describe an inferred, static or automated observation as reproduced.
Agreement from another model is not independent confirmation. A clean automated
scan does not establish conformance.

Separate a proposed repair from a tested repair, and a tested repair from an
independently reproduced one. State what was not tested, what could not run, and
what a human still needs to decide.

## When to stop

Stop when the acceptance criteria are met and the applicable invariants pass, or
when the remaining work needs a decision, a different environment or human
evaluation. Report that boundary rather than filling it with an unsupported
claim.
