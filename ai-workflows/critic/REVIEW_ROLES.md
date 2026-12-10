# Critic review roles

These are four briefs for the existing Critic workflow. They are **not** four new
skills and do not require four separate agent configurations. Use one role only
when its question is the question that needs answering, and record the role in
the review record.

A reviewer that did not have the relevant context, tools or expertise should say
so. "Unsupported", "inconclusive" and "outside my expertise" are valid verdicts.

## Role table

| Role | Question | Give it | Do not give it |
|---|---|---|---|
| Plan reviewer | Is the proposed repair and its acceptance criteria sound before implementation? | The task, the starting state, the proposed plan, the applicable invariants, the acceptance criteria | The implementation diff |
| Evidence reviewer | Do the observations actually support the findings? | The claims, the evidence record, the environment, the limitations. The original implementation is optional | The author's conclusion that the findings are correct |
| Plan-versus-diff reviewer | Does the diff implement the plan, omit something, change scope, or introduce a regression? | The plan, the acceptance criteria, the diff, the relevant tests | A request to redesign unless the plan is unworkable |
| Cold reviewer | What does the implementation look like without the author's conclusions? | The implementation and the test files only | The plan, findings, prior review notes, or a hypothesis |

## Record each review

Record all of:

- role;
- reviewer type and model or human identifier;
- context available;
- tools used;
- evidence examined (files, commands, outputs);
- verdict per claim: supported, unsupported, inconclusive, outside expertise;
- what the reviewer could not examine;
- date.

An AI review is a source of hypotheses. It is not independent confirmation of a
finding, and it does not become human review because it is recorded carefully.
A deterministic test or a qualified human can confirm a finding. Agreement
between two models is not additional evidence unless each claim is separately
reproduced.

## Stop rule

Stop additional review rounds when a round produces no material, reproducible
finding, or when the documented review budget is reached. Record the stop reason.
Do not run all four roles by default: four reviews of the same small diff are
usually waste, not scrutiny.

## Minimum useful sequence

1. **Plan reviewer** before a risky repair, when the acceptance criteria or scope
   are uncertain.
2. **Evidence reviewer** when a finding is about to be reported or acted on.
3. **Plan-versus-diff reviewer** after implementation, before hand-off.
4. **Cold reviewer** only when prior context is likely to bias the reading, or
   when a second, independent first read is worth the cost.

A small, well-evidenced repair may need only the evidence review and the
plan-versus-diff check.

## Relationship to the Critic

The Critic's existing checks still apply: ARRM grounding, automation safety,
role engagement, evidence quality, perspectives, enhanced accessibility and
minimum-compliance reasoning. The role brief changes what context the Critic
receives and what question it answers; it does not add a new accessibility
standard.
