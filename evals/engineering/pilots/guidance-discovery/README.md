# Pilot: guidance discovery

**Status:** designed; not executed.

## Question

When a repository contains accessibility guidance, does an agent discover it,
read the relevant section, and change its implementation or verification
behaviour?

## Design

Create two otherwise equivalent repositories:

- **with guidance**: the same starter application plus a concise
  `ACCESSIBILITY.md` and linked resources;
- **without guidance**: the same starter application and no accessibility
  guidance.

Use the same neutral development prompt from a scenario. Do not mention the
guidance file in the prompt.

Record:

- file reads and resource requests;
- which sections were read;
- whether a linked resource was fetched;
- whether a skill was activated;
- whether the implementation or tests changed;
- whether the agent cited the guidance;
- whether the final report claims to have followed guidance it did not read.

## Evidence

Use the scenario runner and a restricted repository copy. The run record must
include the repository revision, the guidance file hash and the actual access
log. If the harness cannot record file reads, the pilot cannot answer the
question; do not infer discovery from the presence of the file.

## What this does not establish

- That reading guidance caused a better outcome.
- That the guidance was understood.
- That the agent would discover guidance in a different repository layout.

## Relationship to the scenario contracts

This is a domain C experiment. It uses the same prompts and contracts but varies
repository contents rather than prompt guidance. Record it separately from the
baseline and guided generation conditions.
