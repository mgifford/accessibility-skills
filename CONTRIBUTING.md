# Contributing to Accessibility Skills

Thank you for your interest in contributing to [Accessibility Skills](https://github.com/mgifford/accessibility-skills). This project aims to improve the accessibility of AI-generated code, accessibility evaluations and remediation guidance.

## Everyone is welcome

We particularly welcome contributions from people with disabilities. Lived experience is valuable expertise, and programming skills or formal accessibility qualifications are not required.

Contributions can include:

- Reporting accessibility barriers and incorrect AI recommendations.
- Testing with assistive technologies and personalized browser settings.
- Improving skills, documentation and code examples.
- Developing test cases and evaluating AI models.
- Reviewing accessibility guidance and proposed remediations.
- Sharing research and identifying opportunities for upstream collaboration.

If you encounter barriers to contributing, contact the maintainers to discuss alternative ways to participate. You do not need to disclose a disability.

## Getting started

Fork the repository, clone your fork and install the dependencies:

```bash
git clone https://github.com/YOUR-USERNAME/accessibility-skills.git
cd accessibility-skills
npm ci
npx playwright install
```

Review the [README](README.md) and existing skills before making changes. Documentation and issue contributions do not require a local development environment.

## Coding and documentation standards

- Follow existing repository conventions and the [Google style guides](https://google.github.io/styleguide/).
- Use valid, accessible Markdown and semantic HTML.
- Write clear, maintainable code with descriptive names.
- Follow [WCAG 2.2](https://www.w3.org/TR/WCAG22/) Level AA, pursuing applicable AAA improvements where practical.
- Prefer native HTML over unnecessary ARIA.
- Support keyboard navigation, assistive technologies and user preferences.
- Reference authoritative sources, particularly W3C specifications.
- Avoid duplicating guidance maintained in [ACCESSIBILITY.md](https://github.com/mgifford/ACCESSIBILITY.md).
- Keep skills concise, actionable and independent of specific AI models where possible.
- Minimize unnecessary dependencies, computation and AI context consumption.

## Reporting bugs and requesting features

Use [GitHub Issues](https://github.com/mgifford/accessibility-skills/issues) to report problems or propose improvements.

Search existing issues before creating a new one. Where possible, include:

- A clear description of the problem or proposed improvement.
- Who is affected and how.
- Steps to reproduce the problem.
- Expected and actual behavior.
- Relevant browser, assistive technology, AI model or tool versions.
- Supporting evidence and references.

Incomplete reports are welcome. Do not let missing technical information prevent you from reporting an accessibility barrier.

## Testing requirements

Run the relevant automated tests before submitting changes:

```bash
npm test
npm run validate:evals
npm run test:rendered
```

Additional checks may be required depending on the contribution:

```bash
npm run sync:validate
npm run measure:skills
npm run check:arrm-roles
```

When applicable:

- Add regression tests for corrected defects.
- Test keyboard interaction, focus management and assistive technology compatibility.
- Consider light mode, dark mode, forced colors, reduced motion and other user preferences.
- Document manual testing and any known limitations.
- Distinguish automated findings from human-verified results.
- Compare AI performance against a baseline when changing skills or evaluation methods.

Automated tests alone cannot establish accessibility conformance. Report what was tested, what passed and what remains unverified.

## Responsible use of AI

AI-assisted contributions are welcome, but contributors remain responsible for their accuracy and quality.

- Review and understand AI-generated changes before submitting them.
- Disclose substantive AI assistance.
- Verify accessibility claims against authoritative sources and observable behavior.
- Never fabricate test results or present simulated model responses as actual evaluations.
- Do not weaken tests simply to improve evaluation scores.
- Use failures to improve guidance, tooling and development practices.

Skills should help developers prevent accessibility barriers, not provide an excuse for releasing inaccessible software.

## Submitting a pull request

1. Discuss substantial changes in an issue before implementation.
2. Create a branch for your contribution.
3. Keep changes focused and avoid unrelated modifications.
4. Update relevant documentation and tests.
5. Submit a pull request describing the change, its purpose, testing and known limitations.
6. Link related issues and upstream work.
7. Respond to review feedback.

Small documentation corrections and straightforward fixes do not require a separate issue.

## Code review

Reviews consider:

- Accessibility and impact on people with disabilities.
- Technical correctness and standards alignment.
- Quality and reproducibility of testing evidence.
- Maintainability and unnecessary duplication.
- Compatibility with existing skills and evaluation infrastructure.
- Documentation, privacy, security and sustainability.

Maintainers may request changes or additional evidence before merging. Review feedback should be constructive, specific and respectful.

## Community and communication

Use GitHub Issues and pull requests for project discussions and collaboration.

- Respect different experiences, abilities and perspectives.
- Critique ideas and implementations, not individuals.
- Use clear, inclusive language.
- Respect people's time, privacy and communication preferences.
- Welcome questions and acknowledge uncertainty.
- Credit contributors and upstream projects appropriately.
- Do not tolerate harassment, discrimination or exclusion.

Accessibility is a shared responsibility. No individual should be expected to represent an entire disability community.

## Licensing

Contributions must be compatible with the project's [AGPL-3.0 license](LICENSE). Respect third-party licenses, attribution requirements and intellectual property rights.

## Acknowledgments

These guidelines are inspired by [The Good Docs Project contribution template](https://gitlab.com/tgdp/templates/-/blob/main/CONTRIBUTING.md).

We welcome suggestions for making these guidelines and the contribution process more accessible.
