# Pelago: A Code-First Live Architecture Cockpit and Dynamic Test Obligation Engine

Pelago v2 is a Code-First live architecture cockpit, dynamic test obligation engine, and offline report exporter for AI-assisted software development, published on [GitHub](https://github.com/cyberyimein/Pelago) (`v2.0.0-alpha.0`). The earlier spec-first issue archive tool (v1) is preserved on the `archive/v1` branch; v2 completes Phases 1–4, passing 146 automated tests and self-hosted `agcs check --tier all` checks with zero violations.

## Background and Goal

TeaForge organized automated test runs into auditable PCL tables and coverage evidence, and Pelago v1 explored moving that convention upstream into spec-first issue archives. Under high-frequency AI coding, however, maintaining heavy static specs before writing code quickly lags behind implementation. Two sharper questions matter day to day: **what architectural structure and call paths did the Agent just change, and which critical branches or side effects still lack real verification evidence?**

Pelago v2 pivots to a **Code-First** model. Instead of requiring handwritten specs upfront, explicit static analysis builds a drill-down live architecture snapshot directly from source code, computes structural diffs, tracks whether semantic summaries have gone stale, and derives and reconciles test obligations automatically. It continues as an independent Side B engineering tool outside the AnomaloHaris runtime branch.

## Design and Implementation

Pelago v2 centers on a language-agnostic `GraphSnapshot` IR updated through explicit CLI (`pelago sync`) or local HTTP API (`POST /api/sync`) calls, stored atomically as compact `.json.gz` snapshots under `.pelago/snapshots/`:

- **Mixed-language static analyzers**: Node.js, TypeScript, and `.vue` SFCs are analyzed via the TypeScript Compiler API (preserving dual `<script>` line accuracy and component entries); Python uses a zero-dependency built-in `ast` analyzer (FastAPI/Flask/CLI entries, `if/match/except/raise` branches, IO operations, multi-root import resolution, and per-file syntax-error fallback). A single sync merges mixed full-stack repositories while filtering `.gitignore` entries, nested `**/tests/**`, and build/output artifacts.
- **Fingerprinted semantics and dynamic test obligations**: Modules and functions automatically infer first-sentence JSDoc/docstring summaries, visibility, and semantic roles (`http-entry`, `ui-component`, `db-io`, `http-io`, `file-io`, `state-store`, etc.). Human or external-Agent summaries bind to `astFingerprint` and turn `stale` whenever underlying code changes. Test obligations are derived from entries, branches, IO, and change impact, then reconciled against real coverage, test results, and Agics (`agcs`) gate JSON.
- **Three.js 2D / 3D live architecture canvas**: The Vue 3 + Three.js cockpit replaces generic graph layout with a deterministic subsystem-island and architectural-swimlane layout engine, supporting smooth `2D Flat ↔ 3D Layers` camera transitions, box-locked semantic-zoom HUD (`minimal / compact / full`), `Domain / Diff / Health` color lenses, expanded `220×72` readable function cards, electrified call-chain tracing, horizontal sequence swimlanes, and `Prev / Next` snapshot replay.

## Current Capabilities

- **Full-stack repository scanning and compact storage**: `pelago init | sync | serve | export | annotations todo` with `language: auto | node | python | mixed`; on a real mixed full-stack repository, `.json.gz` compression and noise filtering reduced snapshot size from 16 MB to ~928 KB.
- **Dynamic test obligations and Agics bridge**: Parses Istanbul/V8 JSON, LCOV, Python `coverage.py` JSON, plus Vitest, Jest, Playwright, pytest JSON, and XXE-safe JUnit XML. Maps `agcs check --format json` findings so nodes flagged by `G05/G10/G11` or stale coverage downgrade to `suspicious`, alongside inline `Waive` (requiring a human reason and auto-staling on code changes), `Restore`, and manual obligation creation.
- **Model-free external annotation workflow**: `pelago annotations todo` and `GET /api/annotations/todo` export missing or stale summary targets so an external coding Agent can write `annotations.json` and sync it back with `pelago sync --annotations`.
- **Offline report export**: One-click export of XSS-safe self-contained **PCL HTML** and **Markdown** review reports.

## Boundaries and Tradeoffs

Pelago v2 ships no built-in LLM API and no hidden background file-watcher daemon; snapshots, summary updates, and evidence reconciliation run only on explicit invocation. The local server binds to `127.0.0.1` by default without built-in authentication and is not designed for public network exposure.

The tool strictly separates code facts, test expectations, and runtime evidence: passing test counts never stand in for code coverage, and waivers require an explicit human reason tied to the target fingerprint. Real-time multi-user editing and built-in headless PDF rendering are out of scope, and static analysis currently covers TypeScript/Vue and Python.

## Status and Next Step

Pelago v2 is public at `v2.0.0-alpha.0` with Phases 1–4 implemented, 146 automated tests across 17 test suites passing, self-hosted `agcs check --tier all` passing with zero violations, and end-to-end visual verification completed on a real full-stack mixed repository.

Next steps focus on daily dogfooding across more live repositories, refining narrow-viewport responsiveness and interaction polish, improving cross-language edge accuracy, and planning additional language analyzers based on real usage feedback.

## Technology Stack

Node.js / TypeScript / Vue 3 / Three.js / Python AST / Vitest / npm Workspaces / Git / gzip JSON / AGCS Bridge
