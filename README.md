# A11y Skills Collection

AI agent skills derived from `examples/` best practice guides.
Each skill distills a full example into agent-actionable rules.
**The `examples/` file is always the canonical source of truth.**

> **Looking for the AGENTS.md approach?** If you want to add accessibility guidance to a project via `AGENTS.md` or `ACCESSIBILITY.md` files (for GitHub Copilot, Cursor, or any AI agent), see the companion repo: **[mgifford/ACCESSIBILITY.md](https://github.com/mgifford/ACCESSIBILITY.md)**. See [ACCESSIBILITY.md](./ACCESSIBILITY.md) for a full comparison.
> Not sure when to use AI skills vs scanners like axe? Read [AI-Assisted Accessibility Audits Guide](./docs/AI_AUDIT_GUIDE.md). For maintainer and architecture documentation, see [docs/README.md](./docs/README.md).
> To evaluate whether the skills change agent behaviour, see [Evaluating Agent Accessibility](./docs/EVALUATING_AGENT_ACCESSIBILITY.md). See [Engineering Evaluation Framework](./docs/ENGINEERING_EVALUATION_FRAMEWORK.md) for realistic scenarios and contracts. Evidence levels, the dialog reverse-mutation result and the separate 2×2 experiment are in [Evidence Levels](./docs/EVIDENCE_LEVELS.md), [Mutation Evaluation](./docs/MUTATION_EVALUATION.md) and [Factorial Experiment](./docs/FACTORIAL_EXPERIMENT.md).
> **New: See the [Operating Model](./docs/OPERATING_MODEL.md)

## Available Skills

| Skill | Derived from | Install |
| --- | --- | --- |
| [ACCESSIBILITY-general](./skills/ACCESSIBILITY-general/SKILL.md) | `AGENTS.md` + project-wide | General project skill |
| [beyond-aa](./skills/beyond-aa/SKILL.md) | `examples/BEYOND_AA_BEST_PRACTICES.md` | ✅ |
| [anchor-links](./skills/anchor-links/SKILL.md) | `examples/ANCHOR_LINKS_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [axe-rules](./skills/axe-rules/SKILL.md) | `examples/AXE_RULES_REFERENCE.md` | ✅ |
| [behavioral-a11y](./skills/behavioral-a11y/SKILL.md) | `examples/BEHAVIORAL_ACCESSIBILITY_AUTOMATION.md` | ✅ |
| [bug-reporting](./skills/bug-reporting/SKILL.md) | `examples/ACCESSIBILITY_BUG_REPORTING_BEST_PRACTICES.md` | ✅ |
| [aria-live-regions](./skills/aria-live-regions/SKILL.md) | `examples/ARIA_LIVE_REGIONS_BEST_PRACTICES.md` | ✅ |
| [audio-video](./skills/audio-video/SKILL.md) | `examples/AUDIO_VIDEO_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [ci-cd](./skills/ci-cd/SKILL.md) | `examples/CI_CD_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [cli-audit](./skills/cli-audit/SKILL.md) | Playwright + axe (operational wrapper) | ✅ |
| [charts-graphs](./skills/charts-graphs/SKILL.md) | `examples/CHARTS_GRAPHS_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [color-contrast](./skills/color-contrast/SKILL.md) | `examples/COLOR_CONTRAST_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [content-design](./skills/content-design/SKILL.md) | `examples/CONTENT_DESIGN_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [forms](./skills/forms/SKILL.md) | `examples/FORMS_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [image-alt-text](./skills/image-alt-text/SKILL.md) | `examples/IMAGE_ALT_TEXT_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [keyboard](./skills/keyboard/SKILL.md) | `examples/KEYBOARD_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [light-dark-mode](./skills/light-dark-mode/SKILL.md) | `examples/LIGHT_DARK_MODE_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [maps](./skills/maps/SKILL.md) | `examples/MAPS_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [manual-testing](./skills/manual-testing/SKILL.md) | `examples/MANUAL_ACCESSIBILITY_TESTING_GUIDE.md` | ✅ |
| [mermaid](./skills/mermaid/SKILL.md) | `examples/MERMAID_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [navigation](./skills/navigation/SKILL.md) | `examples/NAVIGATION_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [plain-language](./skills/plain-language/SKILL.md) | `examples/PLAIN_LANGUAGE_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [print](./skills/print/SKILL.md) | `examples/PRINT_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [progressive-enhancement](./skills/progressive-enhancement/SKILL.md) | `examples/PROGRESSIVE_ENHANCEMENT_BEST_PRACTICES.md` | ✅ |
| [speech-recognition](./skills/speech-recognition/SKILL.md) | `examples/SPEECH_RECOGNITION_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [svg](./skills/svg/SKILL.md) | `examples/SVG_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [tables](./skills/tables/SKILL.md) | `examples/TABLES_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [tooltips](./skills/tooltips/SKILL.md) | `examples/TOOLTIP_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [touch-pointer](./skills/touch-pointer/SKILL.md) | `examples/TOUCH_POINTER_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [user-personalization](./skills/user-personalization/SKILL.md) | `examples/USER_PERSONALIZATION_ACCESSIBILITY_BEST_PRACTICES.md` | ✅ |
| [opquast-digital-quality](./skills/opquast-digital-quality/SKILL.md) | Opquast checklist (external) | ✅ |
| [upstream-first](./skills/upstream-first/SKILL.md) | [mgifford/upstream-first](https://github.com/mgifford/upstream-first) (external) | ✅ |

## Alternative Accessibility Skills

For a complementary, frontend-focused approach that emphasises writing minimal, accessible HTML, CSS, and JavaScript by trusting the browser over ARIA engineering, see:

**[mikemai2awesome/agent-skills — `frontend-a11y`](https://github.com/mikemai2awesome/agent-skills/tree/main/skills/frontend-a11y)**

Key principles from that skill that align well with this repo:

- **Trust the browser** — native elements (`<dialog>`, `<details>`, `<button>`) over ARIA-hacked `<div>`s
- **Semantic over ARIA** — use the right element; ARIA supplements HTML, it doesn't replace it
- **Less is more** — every ARIA attribute you don't write is one less thing to break
- **Style with ARIA attributes** — use `[aria-expanded="true"]` as CSS hooks instead of adding redundant modifier classes

Install using the `npx skills` CLI:

```bash
npx skills add mikemai2awesome/agent-skills --skill frontend-a11y
```

The two skill sets are complementary: `mikemai2awesome/agent-skills` covers the "how to write accessible HTML/CSS/JS" layer; this repo (`mgifford/accessibility-skills`) covers the WCAG conformance, testing, topic-specific patterns (forms, SVG, charts, maps, etc.), and project-level documentation layer.

## Context-Aware Accessibility Repair

The skills teach a repair workflow, not a repair catalogue:

1. discover the project's actual technology context from manifests, lockfiles,
   imports, existing components, tests, and `ACCESSIBILITY.md`;
2. prefer native capabilities, existing components, installed framework
   components, and supported upstream fixes before adding anything;
3. retrieve a canonical repair pattern only when a published
   `ACCESSIBILITY.md` catalogue or verified local checkout is available;
4. verify the repaired behavior, preserve existing enhancements, and report what
   remains untested.

The canonical repair catalogue is owned by `ACCESSIBILITY.md` and is published
from its default branch (PR #172, revision `f2371e5`). The skills retrieve it
when a verified local checkout or published JSON is available and use a
documented fallback otherwise. See
If you have a local canonical checkout, `npm run repair:lookup -- --canonical ../ACCESSIBILITY.md --component dialog --rule aria-dialog-name` performs an offline deterministic lookup.

[Context-Aware Repair Integration](./docs/REPAIR_INTEGRATION.md) for status,
retrieval, offline behavior, and the decision not to add a separate
`repair-selection` skill. Context cost is measured with
`npm run measure:skills`; see [Skill Context Budget](./reports/skill-budget.md).

## How to Install Skills

### Option 0: npx / `skills` CLI — Quickest Installation

This repository follows the standard `skills/` directory layout, making it compatible with the [`skills` CLI](https://www.npmjs.com/package/skills):

```bash
# Install a single skill
npx skills add mgifford/accessibility-skills --skill forms

# Install multiple skills
npx skills add mgifford/accessibility-skills --skill forms --skill keyboard

# Install all skills
npx skills add mgifford/accessibility-skills
```

Skills are installed into your project's local `skills/` directory so any AI agent can find them.

### Option 1: Claude Code (CLI) — Local Packaging

This repository does **not** publish prebuilt `.skill` archives. Older
instructions referenced `skills/<skill-name>.skill`, but those files are not on
the default branch and a `curl` against them returns 404. Use the `skills` CLI
(Option 0) or build an archive from the checkout you audited:

```bash
cd skills
zip -r light-dark-mode.skill light-dark-mode/
cp light-dark-mode.skill ~/.claude/skills/
```

Claude Code will load all `.skill` archives from `~/.claude/skills/` on startup.
Keep `SYNC.md` inside the archive so the canonical source revision travels with
the content. Publishing prebuilt archives would need a maintainer decision and a
release process; it is not part of the current distribution model. See
[Retirement Readiness](./docs/RETIREMENT_READINESS.md) for the open distribution
question.

### Option 2: Claude.ai Projects — Browser Interface

To use skills with Claude in the browser (claude.ai):

1. Open **Claude.ai** → go to your **Project**
2. Click **Project instructions** (or **Set project instructions**)
3. Copy the contents of the relevant `SKILL.md` file(s) into the instructions field
4. Claude will apply those rules for all conversations in that project

For the general skill, copy `skills/ACCESSIBILITY-general/SKILL.md`.
For topic-specific work, also add the relevant topic skill (e.g., `skills/forms/SKILL.md`).

### Option 3: AGENTS.md — Project-Level (any AI agent)

Reference skills in your project's `AGENTS.md` so any AI agent working on the repo knows to load them:

```markdown
## Skills

Before working on color themes: read `skills/light-dark-mode/SKILL.md`
Before working on forms: read `skills/forms/SKILL.md`
For all accessibility work: read `skills/ACCESSIBILITY-general/SKILL.md`
```

### Option 4: Cursor / Copilot / Other Agents

Add skill file references to `.cursorrules`, your Copilot system prompt config, or equivalent:

```text
When working on forms, follow the rules in skills/forms/SKILL.md.
When working on color themes, follow the rules in skills/light-dark-mode/SKILL.md.
```

## How Skills Stay in Sync

Each skill directory contains a `SYNC.md` recording:

- `canonical_source` — which `examples/` file or `AGENTS.md` this skill is derived from
- `last_synced_commit` — canonical commit at the last reviewed sync point
- `last_reviewed_commit` and `review_decision` — what was reviewed and whether the
  skill was updated, needed no update, or still needs further review
- `sync_mode: external` or `sync_mode: not-applicable` — for skills that are not a
  distillation of one local canonical guide

[`scripts/sync-check.sh`](./scripts/sync-check.sh) is the single comparison
engine. [`scripts/sync.mjs`](./scripts/sync.mjs) is the local-first CLI around
it. See [SYNC_WORKFLOW.md](./docs/SYNC_WORKFLOW.md) for the full model.

```bash
npm run sync:status
npm run sync:diff -- --skill forms
npm run sync:review -- --skill forms --decision no-update --note "No material change"
npm run sync:validate
npm run sync:report -- --output sync-report.md
```

The CLI discovers the canonical checkout from `--canonical`, an environment
variable, `sync.config.yaml`, or a sibling directory. It does not need a model,
the network, GitHub credentials, or a monorepo. The
[workflow](./.github/workflows/skill-sync-check.yml) runs the same engine on a
schedule and on relevant pushes, and opens or updates one issue per finding.
The
[ACCESSIBILITY.md workflow](https://github.com/mgifford/ACCESSIBILITY.md/blob/main/.github/workflows/sync-check-accessibility-skills.yml)
runs the same engine against its checkout and links to that issue instead of
creating a duplicate.

Some canonical sources — finding terminology, lifecycle states, the finding
schema, and policy classification (`obligation`/`handling`/`evidence_status`)
— are shared vocabulary consumed by several skills without being any one
skill's `canonical_source`. See [`VOCABULARY_SYNC.md`](./VOCABULARY_SYNC.md)
for that mapping and `./scripts/sync-check.sh --vocab` for the check that
covers it.

## Evaluation Manifests

Repo-local eval manifests live in `evals/`, separate from `skills/` so they are
not distributed with the skills. Each manifest points to the skill file it
evaluates and defines grouped, deterministic assertions over a stored response.

`node scripts/run-evals.mjs` checks a saved response file for required and
prohibited wording. It does **not** invoke a model. Fixtures under `responses/`
are hand-authored reference records, not model transcripts; a green suite is a
regression guard for the fixtures, not evidence that an agent follows the
guidance. `npm run test:evals` proves the assertions can fail, and
`npm run test:guidance` guards the 31-criterion list, focus-criterion labels, and
axe baseline tags. `npm run compare:evals` feeds the same tasks to an external
agent command under controlled conditions A–E and reuses these assertions;
`npm run test:compare` validates that harness with a stub agent, so no model or
API key is required for routine checks. For a real headless run, see
[Real Model Execution](./docs/REAL_MODEL_EXECUTION.md) and
`scripts/dsh-agent.sh`. For a lower-cost Workers AI path with AI Gateway rate
limits, see [Cloudflare Model Execution](./docs/CLOUDFLARE_MODEL_EXECUTION.md).

Representative skills include negative guardrails against unsupported
conformance claims, disability inference, fabricated assistive-technology
testing, invented ARRM identifiers, and automatic AAA downgrades. The
`evals/beyond-aa/` manifest adds implicit-consideration scenarios where the
prompt never mentions AAA.

See [evals/README.md](./evals/README.md) for the assertion format and
[Evaluating Agent Accessibility](./docs/EVALUATING_AGENT_ACCESSIBILITY.md) for
model comparisons, rendered tests, and reporting limits. For the public summary
of models tested, dates, and what the evidence does and does not support, see
[`reports/`](./reports/README.md) and the static
[evaluation dashboard](./reports/site/index.html).

## Design Principle

> Skills are distillations, not mirrors.

A skill contains: required patterns, ARIA usage, Definition of Done checklist items,
and non-obvious gotchas. It does NOT contain extended prose rationale or external links.
This keeps skills compact and fast for agents to load.

## Contributing a New Skill

1. Identify a stable, reviewed file in `examples/`
2. Create `skills/your-topic/SKILL.md` — distilled, agent-actionable rules
3. Create `skills/your-topic/SYNC.md` — set `canonical_source`, leave `last_synced_commit` blank
4. Optionally add `skills/your-topic/scripts/`, `skills/your-topic/references/`, or `skills/your-topic/assets/` subdirectories
5. Optionally package locally: `cd skills && zip -r your-topic.skill your-topic/` (archives are not committed or published)
6. Add a row to the table above and open a PR

## Related Projects

- [Mike Mai's Agent Skills](https://github.com/mikemai2awesome/agent-skills)
- [Intopia's Web Accessibility Skill](https://github.com/Intopia/intopia-web-accessibility-skill/)
- [A11y Spec-First Coding](https://github.com/LaurenceRLewis/a11y-spec-first-skill)
- [ACCESSIBILITY.md](https://github.com/mgifford/ACCESSIBILITY.md) - Canonical governance, templates, component guidance, testing procedures, and trusted-source registry.
- [Microsoft Accessibility Considerations Toolkit](https://github.com/microsoft/Microsoft-Accessibility/tree/main/Accessibility-Considerations-Toolkit) - Research-informed access considerations and evaluation methodology; not a WCAG compliance tool or a representation of disabled people.
- [A11y.md](https://github.com/fecarrico/A11Y.md)
- [Accessibility Agents](https://github.com/Community-Access/accessibility-agents)

## Trusted Sources

The canonical trusted-source registry is
[`examples/TRUSTED_SOURCES.yaml`](https://github.com/mgifford/ACCESSIBILITY.md/blob/main/examples/TRUSTED_SOURCES.yaml)
in the ACCESSIBILITY.md repository. This repository does **not** maintain a
second copy. Use the
[human-readable guide](https://github.com/mgifford/ACCESSIBILITY.md/blob/main/TRUSTED_SOURCES.md),
including its
[resource discovery by task](https://github.com/mgifford/ACCESSIBILITY.md/blob/main/TRUSTED_SOURCES.md#finding-resources-by-task),
to choose a source. Registry inclusion is not an endorsement or proof of
authority, and a source's licence or AI-use terms may restrict reuse.

The registry is a reference for people and agents. Installing or using a skill
does not require a network request.

## License

This repository is licensed under the [GNU Affero General Public License v3.0](./LICENSE).
Skills remain concise derivatives of their canonical sources; the licence of a
linked external resource is separate and is recorded in the trusted-source
registry where known.
