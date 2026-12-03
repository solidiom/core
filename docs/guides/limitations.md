---
id: known-limitations
title: "Known Limitations"
doc_type: reference
audience: "developers"
tags: [limitations, CUT-005]
lifecycle: current
maturity: ga
date: 2026-08-07
---

# Known Limitations

**Task:** CUT-005
**Status:** Current

This document catalogs current limitations of Solidiom GA. Items are organized by severity and include target phases for resolution.

## Solid 2 Version Support

**Severity:** Low
**Target:** Phase 4 (v1.0 stable)

Solidiom is built on the Solid 2 stable line (`solid-js` / `@solidjs/web` 2.0.4). Solid 2 reached GA, so the pre-GA cascade risk this section described no longer applies: Solid's own minor/patch releases are backward compatible under semver, and the Solidiom support window tracks a rolling 3-version stable range (`tools/solid-matrix.json`) tested in nightly CI.

- Solid 2 stable is under active maintenance; new features arrive in minors, not breaking changes
- A Solid 2 major (2 → 3), if it ever ships, would require updates across all Solidiom primitives — the same as any framework major
- Primitives advertise `catalog:` peers resolved to the current stable pin; the published `peerDependencies` floor is the support window's `low` version

**Mitigation:** For a pinned deployment, depend on the exact `2.0.x` you validated. The Solidiom support window (`peerRange` in `tools/solid-matrix.json`) states which stable versions are tested; staying inside it keeps you covered by CI.

## API Stability

**Severity:** Low
**Status:** Resolved at v1.0.0

Solidiom honors semantic versioning from v1.0.0: `MAJOR` bumps carry breaking public-API changes, `MINOR` bumps add capability additively, `PATCH` bumps are fixes only. The public API surface is everything exported from a package's entry points plus the JSON files in `registry/`.

- Internal APIs (not exported) may change without notice — they are not public API
- The recipe contract carries its own compatibility token (`CONTRACT_VERSION`), bumped independently of package versions (`pnpm contract:bump`, history via `pnpm contract:history`)
- Every breaking change ships with a changelog migration entry; a codemod accompanies it where one is feasible

**Mitigation:** Semver ranges (`^1.0.0`) are safe for upgrades; review the changelog on major boundaries.

## Browser Support

**Severity:** Medium

### WebKit / Safari

Safari 17.2+ is required. WebKit has known limitations on some systems:

- Some CSS features used in recipe outputs have partial WebKit support
- System-level dependencies on some testing environments block full WebKit CI coverage
- Safari on iOS has additional constraints around focus management in some contexts

**Certified browsers:**

| Engine   | Browsers            | Status                                 |
| -------- | ------------------- | -------------------------------------- |
| Chromium | Chrome, Edge, Brave | Certified                              |
| Gecko    | Firefox             | Certified                              |
| WebKit   | Safari 17.2+        | Limited — known issues on some systems |

**Target:** Full WebKit certification is tracked for a post-GA release.

## Accessibility

**Severity:** Low
**Target:** Phase 4

Solidiom GA ships with WCAG 2.2 AA compliance, but full assistive technology coverage is not yet complete.

### Current Coverage

- **VoiceOver (macOS)** — Verified for all primitives. This is the current AT baseline.
- **axe-core** — Zero violations across all primitives.
- **Keyboard navigation** — Complete contracts for all primitives.

### Deferred to Phase 4

- **NVDA** — Windows screen reader coverage not yet tested
- **JAWS** — Windows screen reader coverage not yet tested
- **TalkBack** — Android screen reader coverage not yet tested
- **Zoom beyond 200%** — Not tested for all primitives
- **AAA contrast** — Current target is AA; AAA is deferred
- **prefers-reduced-motion** — Adaptations not comprehensive
- **Touch interactions** — Touch interaction patterns not yet verified

## Playground

**Severity:** Informational
**Target:** M6

The interactive playground for exploring primitives live in the browser is not yet available.

**Target:** Milestone M6.

## Analytics

**Severity:** Informational
**Target:** M6

Usage analytics and component adoption metrics are not yet available.

**Target:** Milestone M6.

## Newsletter

**Severity:** Informational
**Target:** M6

The newsletter subscription system is not yet available.

**Target:** Milestone M6.

## Compile-Time Optimizations

**Severity:** Informational
**Status:** Phase 3A — In incubation

Compile-time optimizations for Solidiom primitives are in incubation and not part of the GA release.

- Optimization passes are experimental and not enabled by default
- No performance guarantees for compile-time transforms
- API for optimization plugins is unstable

## Generative Authoring

**Severity:** Informational
**Status:** Phase 3B — Not started

AI-assisted component generation and design-to-code features are planned but not started.

**Target:** Phase 3B.

## Server-Side Rendering

**Severity:** Low

SSR and hydration support is present but not all edge cases are covered:

- Basic SSR works for primitives and components
- Hydration mismatches may occur in complex state scenarios
- Streaming SSR is not yet supported
- Some edge cases around focus management during hydration are not resolved

**Mitigation:** For SSR-heavy applications, test thoroughly with your specific rendering patterns. Client-side rendering is the fully supported mode.
