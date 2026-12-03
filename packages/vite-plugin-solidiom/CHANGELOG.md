# @solidiom/vite-plugin

## 1.0.0

### Major Changes

- [#26](https://github.com/solidiom/core/pull/26) [`38a2b53`](https://github.com/solidiom/core/commit/38a2b536a1be96757149e4307576c88af3383683) Thanks [@devx](https://github.com/devx)! - First stable release (v1.0.0). These packages ride the coordinated Solid 2 stable
  transition alongside the primitives and recipes, so they join the workspace-wide
  1.0.0 baseline.

  - `@solidiom/cli` — resolves `solid-js`/`@solidjs/web` peers to stable `2.0.4` and
    materializes Solid 2 templates.
  - `@solidiom/vite-plugin` — Solid 2 stable compiler chain (`@solidjs/vite-plugin`).
  - Adapters (`carousel-embla`, `date-internationalized`, `positioning-floating-ui`,
    `positioning-minimal`, `table-tanstack`, `virtualization-tanstack`) — Solid 2 native.
  - `@solidiom/themes`, `@solidiom/unocss-preset` — stable token/styling line.

## 0.7.0

### Minor Changes

- [`729f66d`](https://github.com/solidiom/core/commit/729f66d38adbb6f044ebcaae406fe129dc414a86) Thanks [@devx](https://github.com/devx)! - Release 0.7.0. Coordinated workspace-wide minor bump: all 103 published `@solidiom/*` packages advance from `0.6.0` to `0.7.0` in lockstep.

  - **Solid 2 rolling window advanced to the `2.0.0-rc.21` tier.** The compat matrix moved through rc.20 to `{ low: 2.0.0-rc.18, mid: 2.0.0-rc.20, high: 2.0.0-rc.21 }`, with the installed toolchain pinned to `2.0.0-rc.21` (solid-js, @solidjs/web; @solidjs/signals follows transitively). The peer floor moves to `>=2.0.0-rc.18 <3.0.0`; rc.16 remains the lowest tier ever verified green, so nothing previously supported is dropped below the tested floor. `babel-preset-solid` stays at `2.0.0-rc.2` - its release line is version-decoupled from the runtime.
  - **Companion-pin refresh.** `@solidjs/testing-library` moves to `^1.0.0-rc.2` (registry `next` tag; peers `>=2.0.0-0`); node and browser suites are green on rc.2.
  - **Solid 2 GA transition tooling.** `scripts/solid2-stable-transition.mts` rewritten: it now keeps the `tools/solid-matrix.json` schema (window collapsed to the stable version, compiler resolved from npm), rewrites catalog/overrides block-scoped, verifies every version against the npm registry before writing anything, refuses prerelease input, and regenerates the lockfile.
  - **All 30 Solid Router templates migrated to `@solidjs/router@2.0.0-next.43`.** The 2.x config-API rewrite replaces `<Router>/<Route>` with `createRouter({ routes: defineRoutes([...]) })` (root as render-prop child), drops `<A>` for plain `<a>` links (`end`-match usage moves to `useLinkState().current()`), and corrects a stale `jsxImportSource: "solid-js"` in 29 template `tsconfig.json` files to `@solidjs/web`. All 30 templates verified with `tsc` + `vite build`.
  - **Toolchain repairs that make the compat matrix real.** `set-solid-version.mjs` no longer forces `babel-preset-solid` to the tier version (no such releases exist; pnpm silently ignored the dead override, so nightly tiers were testing the pinned toolchain); the compiler pin now comes from the matrix `compiler` field and every resolved version is verified against npm before being written. `update-solid-window.mts` keeps the compiler pin, verifies new versions on npm, generates a prerelease-aware peer range, and rewrites only inside `catalog:`/`overrides:` blocks. Every package `test` script now points at the shared root vitest config so the node lanes actually apply the browser-test exclusion.
  - **E2E and CI hardening.** Docs e2e `webServer` made spawnable and port-configurable; webkit coverage restored, dead parity wiring removed, and load flakes fixed. Site Astro sources reformatted under prettier-plugin-astro 1.1.0.

## 0.6.0

### Minor Changes

- Release all publishable workspace packages as 0.6.0.

## 0.5.0

### Minor Changes

- [`7253b42`](https://github.com/solidiom/core/commit/7253b42359b80003b82d70ccb383193461c1b9f2) Thanks [@devx](https://github.com/devx)! - This is the workspace-wide 0.5.0 release.

## 0.4.0

### Minor Changes

- Beta release 0.4.0. Coordinated workspace-wide minor bump.

  - **Solid 2 support window advanced to `2.0.0-rc.1`.** `solid-js` and
    `@solidjs/web` are pinned to `2.0.0-rc.1` (previously `2.0.0-rc.0`) across the
    root dev dependencies, workspace overrides, and templates. The rolling Solid
    window (`tools/solid-matrix.json`) advances to
    `{ low: 2.0.0-beta.34, mid: 2.0.0-rc.0, high: 2.0.0-rc.1 }` with peer range
    `^2.0.0-beta.34`.
  - **`@solidiom/adapter-table-tanstack`** is rewritten against
    `@tanstack/table-core` v9's feature-modular API (`tableFeatures` +
    `constructTable` with `createCoreRowModel` / `createSortedRowModel` /
    `createFilteredRowModel`), replacing the v8 `createTable` / `getCoreRowModel`
    shape. The public capability surface (`createTanStackTableAdapter` and the
    `TableModelCapability` interfaces) is unchanged; consumers now resolve
    `@tanstack/table-core@9`.
  - **`@solidiom/cli`** resolves registry package versions as caret ranges
    (e.g. `^0.4.0`) instead of exact pins when planning installs, so consumers
    pick up in-range single-package releases without a registry regeneration.
    Pre-release versions and dist-tags are left unchanged. Also bumps `zod` to v4
    (`z.record` now takes an explicit key schema) and `ts-morph` to v28 with no
    change to CLI behavior or output.
  - **Dependency refresh** across adapters:
    `@solidiom/adapter-virtualization-tanstack` bumps `@tanstack/virtual-core` to
    3.17.8, and `@solidiom/adapter-date-internationalized` bumps
    `@internationalized/date` to `^3.12.3`. All packages refreshed to their latest
    compatible releases (TypeScript kept on the 6.x line).
  - **Release tooling** hardened: fail-fast Cloudflare token pre-flight with setup
    guidance that probes the Pages API instead of `/tokens/verify`, and a script
    to unpublish versions.
  - **Site & branding:** quadrant mark applied across brand assets and site
    chrome, footer community links point to on-site pages, and top-nav / language
    switcher spacing fixes.
  - **Documentation** synchronized with the current implementation, and an
    AI-assisted contributions policy added.

## 0.3.0

### Minor Changes

- Beta release 0.3.0

  - Resolved offline smoke-test fixture errors (verdaccio publish conflicts,
    pnpm integrity check failures).
  - Eliminated E2E test hydration-timing flakiness across all browser projects.
  - All CI gates pass: smoke-create-prep, site-e2e, and the full test surface.

## 0.0.1

### Patch Changes

- [`797c1b7`](https://github.com/solidiom/core/commit/797c1b7c492a4a89d0c80af70c35c66510c65f00) Thanks [@devx](https://github.com/devx)! - Implement the CSS emitter (RECIPE-002). Every recipe in `@solidiom/recipes-css` — all 13 shipped scopes — is now generated from `tools/recipe-contract-definitions.ts` by `tools/recipe-emit-css.ts` (`pnpm run recipe:emit:css[:check]`) rather than hand-authored. Both emission forms (`src/styles/<name>.css` and, for a scope with variants, `src/recipes/<name>.variants.ts`) come from the same source and cannot drift from each other.

  This migration fixes real defects the hand-authored stylesheets had, which means some visual output changes:

  - `Button`'s CSS profile previously emitted 11 `solidiom-btn--*` variant classes with no definitions anywhere in the package — every non-default `variant`/`size` combination silently rendered as the default. All 6 variants × 4 sizes, plus two compound variants (`ghost`+`icon`, `link`+`md`), now render correctly.
  - `Switch`'s thumb previously animated via an ancestor selector (`[data-part="root"][data-state="on"] [data-part="thumb"]`), which the class-string form cannot express. The thumb now carries its own `data-state` and animates directly.
  - `Alert` previously carried a redundant, unused `solidiom-alert--<variant>` class; styling was already driven entirely by the primitive's `data-state`. The dead class is removed from the wrapper.
  - Ten previously-hardcoded literal values (focus ring colour, several corner radii, several box shadows, the switch track colour, the dialog scrim) are now spelled through canonical token identities in `tools/recipe-contract-tokens.ts`, with `var(--ui-*, fallback)` fallbacks matching the prior literals, so unthemed output is visually unchanged.

  `@solidiom/vite-plugin`'s static variant-expansion transform (`variantExpansion` option) now correctly inlines a `cva()` call's `compoundVariants`, appending a compound's class when every one of its `when` conditions matches the resolved (explicit-or-default) variant values, in declaration order after the single-axis classes. Previously it had no `compoundVariants` handling at all, so a generated `cva()` call with compound variants would statically expand with the compound's classes silently missing.
