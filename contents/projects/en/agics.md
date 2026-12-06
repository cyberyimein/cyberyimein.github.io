# Agics: An Integrity Gate System for Agent Coding

Agics (Agentic Gate Integrity Check System, CLI command `agcs`) is a quality and test gate CLI for TypeScript/Vue and Python repositories, published under the MIT License on [GitHub](https://github.com/cyberyimein/agics). Version v0.1.0 implements eleven gates (G01–G11), line-drift-resistant ratchet baselines, and specification coverage checks, and runs on its own repository through `agcs.toml`.

## Background and Goal

When working with Agents across multi-language personal repositories, the harder failure mode is not a red test suite, but a green run that quietly bypassed quality constraints. Common examples include silencing type errors with `Any` or `as any`, calling `pytest.skip` inside test bodies, writing assertionless or constant-true tests, swallowing exceptions into default return values, or treating a missing type checker as a pass.

Agics packages these mechanically checkable integrity rules into a standalone CLI. It supports zero-touch audits on unmodified repositories and ratchet baselines that prevent legacy debt from growing after onboarding.

## Design and Implementation

Agics models multi-target repositories (`targets[]`) as a first-class configuration concept, allowing one run to inspect both Python packages and TypeScript/Vue frontends while respecting `.gitignore` during target detection. Python static rules use the standard-library `ast` and `tokenize` modules; TypeScript and `.vue` single-file components are parsed with Tree-sitter so `<script>` blocks preserve original line numbers.

The ratchet baseline (`.agcs/baseline.json`) stores semantic fingerprints derived from symbol paths and normalized code snippets rather than brittle line numbers. Existing entries survive refactoring shifts, new violations block the check, and resolved debt can be removed permanently with `agcs baseline tighten`. Where a technical constraint justifies an exception, static gates accept inline `agcs-ignore[Gxx]` comments only with a concrete reason; bare or vague exemptions are blocked and cannot be baselined.

## Current Capabilities

- Zero-touch scanning: `agcs scan` auto-detects targets without a config file and outputs `terminal`, `markdown`, `json`, or `agent` reports.
- Fast gates (G01–G08): typecheck execution (G01), type escapes (G02), test registration and collection (G03), silent skips and early returns (G04), weak or assertionless tests (G05), silent exception catches (G06), high-confidence credentials and tracked `.env` files (G07), and bidirectional `specs/*.spec.yaml` test coverage (G08).
- Closing and report gates (G09–G11): full test execution verifying that tests ran (G09), LCOV/Cobertura coverage ratcheting with stale-artifact detection (G10), and non-blocking over-mocking and self-mocking reports (G11).
- Explicit skip reporting: when no type checker, spec file, or coverage artifact is configured, the corresponding gate returns `SKIP_EXPLICIT` instead of a false pass.
- Bundled Agent Skill: the repository ships `skills/agcs/` so coding Agents can follow the scan, check, and baseline-tightening workflow directly.

## Boundaries and Tradeoffs

Agics is a static gate engine and tool orchestrator, not a replacement for a project's type checker, test runner, or coverage collector; G01, G09, and G10 invoke the tools already installed in the target environment. Language support in v0.1.0 is limited to Python and TypeScript/Vue.

Integrity-critical gates (G03, G04, G07, G08, and G09) intentionally disallow baselining so missing tests, silent skips, or leaked credentials cannot be normalized as accepted debt. G11 stays report-only because acceptable mock density depends on test context.

## Status and Next Step

Agics is public at v0.1.0, with CI running `ruff`, 342 `pytest` tests, and `agcs check --tier all` against the repository itself. The next planned steps focus on two areas: calibrating static-gate false positives across more real-world repositories while improving missing-environment diagnostics for subpackages, and implementing the Phase 2 dependency-graph gates (G12–G18) and Git hook integration.

## Technology Stack

Python 3.11+ / Typer / Rich / Pydantic / PyYAML / Tree-sitter / pytest / Ruff / uv
