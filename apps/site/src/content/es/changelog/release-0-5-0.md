---
contentSchemaVersion: 1
title: "Versión 0.5.0"
description: "Actualización menor coordinada de todo el espacio de trabajo que lleva los 103 paquetes a 0.5.0; el catálogo crece a 86 primitivos; el análisis axe se extiende al catálogo completo; el contrato de recetas se amplía a 60 identidades de tokens."
keywords: [release, minor, catalog]
locale: es
maturity: beta
product: "Solidiom"
productLayer: changelog
status: published
date: "2026-07-01"
kind: release
version: "0.5.0"
translationSourceHash: "aae1d9bc881cd21074e43f91c26a9119f8468691c8c3b29c4f18c90c8d41939c"
translationStatus: draft
---

# Release 0.5.0

Minor release 0.5.0. This is a coordinated workspace-wide minor bump: every published `@solidiom/*` package moves from `0.4.0` to `0.5.0` in lockstep. The release grows the catalog from 52 to **86 primitives**, extends the executable accessibility scan to cover the full catalog, expands the recipe contract to 60 canonical token identities across 32 recipe-covered primitives, and reconciles the documentation set with the current implementation.

## Versioning

All published packages are versioned together at `0.5.0`. Internal-only packages (`@solidiom/bench`, `@solidiom/eslint-plugin-solidiom`, `@solidiom/adapter-kit`, `@solidiom/release-tools`, `@solidiom/test-doubles`, and the probe harnesses) are excluded from release and remain unpublished.

## Highlights

- **Catalog grows to 86 primitives.** 34 new primitives ship alongside the 52 GA (`stable`) primitives, including app-shell, sidebar, grid, stack, table, typography, chart, code-block, the chat family (composer, layout, message, message-metadata, system-message, tool-calls), and form controls (date-range-input, file-input, input-group, number-input, time-input, tokenizer, multi-selector, segmented-control). The 52 original primitives remain `stable`; the 34 additions are marked `experimental`.
- **Accessibility scan extended to all 86 primitives.** The executable axe-core browser scan now enumerates and passes all 86 primitives with zero violations, up from the 52 GA surface.
- **Recipe contract widened to 60 canonical token identities.** Recipe coverage expands to 32 primitives across the CSS, Tailwind, and UnoCSS profiles.
- **Documentation reconciled with the codebase.** A repository-wide documentation audit corrected catalog counts, workflow and deploy topology, security headers, Solid 2 version references, and dead links, and added a grouped table of contents.

## Accessibility: tiered coverage

Accessibility conformance in 0.5.0 is tiered by primitive status:

- **52 GA (`stable`) primitives** remain the conformance promise: each carries a per-primitive published evidence record and is enforced by the A11Y-004 coverage gate. WCAG 2.2 AA / APG compliance for these primitives is unchanged.
- **34 `experimental` primitives** are covered by the executable axe scan (86/86 passing, 0 violations) but are intentionally **not** GA-gated and do not yet publish per-primitive evidence.

In short: **86 scanned = 52 GA-conformant + 34 experimental (scanned, not yet GA-promised).**

The scan also surfaced and fixed four accessibility or compatibility issues in the newer primitives:

- **`@solidiom/sidebar`** — `Panel` rendered `<aside role="navigation">`, an invalid ARIA-in-HTML combination; it now renders `<nav>` with the accessible name preserved.
- **`@solidiom/tokenizer`** — `Token` used `role="option"` under a `role="group"` root while containing a nested interactive remove button; the invalid role was removed.
- **`@solidiom/stack`** — `Root` rendered a dynamic string tag that Solid 2 rejects (`createComponent` expected a component, got a string); it now renders a literal element.
- **`@solidiom/multi-selector`** — the `role="combobox"` trigger had no accessible name; it now accepts an `aria-label` passthrough as ARIA requires for a combobox.

## Notable changes

### Catalog

- **Primitives:** 52 → 86 (34 new `experimental` primitives; 52 remain `stable`).
- **Recipes:** 32.
- **Templates:** 29 → 31 application starters.
- **Blocks:** 36 page-level composables.
- **Adapters:** 6 framework-neutral algorithm engines.
- **Theme presets:** 4 (Ocean, Forest, Slate, Aurora).

### Recipe contract

- Canonical token identities: 48 → 60.
- Recipe coverage: 13 → 32 primitives across `@solidiom/recipes-css`, `@solidiom/recipes-tailwind`, and `@solidiom/recipes-unocss`.
- `data-state` known scopes: 35 → 53 (42 stateful, 11 stateless) in `SCOPE_STATES`.

### Documentation

- Added `docs/TOC.md` as a grouped index of the full documentation set and reconciled `docs/README.md` with the current tree.
- Corrected catalog counts, the Cloudflare Pages project name, security headers (`X-Frame-Options`, CSP), release-workflow triggers, and Solid 2 RC version references across architecture, guides, operations, QA, and plans docs; fixed dead links.
- Added additive coverage notes to the WCAG audit and axe-scan reports clarifying the 86-scanned / 52-GA tiering. Dated evidence snapshots and the historical Beta-1 evidence index are left unchanged.
- Reconciled recipe and theme contract documentation with current code, including token and scope counts.

## Solid 2 compatibility

`solid-js` and `@solidjs/web` continue to target the `2.0.0-rc` line; the Solid 2 support window and the `@solidiom/astrojs-solid-next` peer range are unchanged from 0.4.0.
