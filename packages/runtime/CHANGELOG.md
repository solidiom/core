# @solidiom/runtime

## 1.0.0

### Major Changes

- [#23](https://github.com/solidiom/core/pull/23) [`2d6c172`](https://github.com/solidiom/core/commit/2d6c1728974522ca614b470a4da92288271051d4) Thanks [@devx](https://github.com/devx)! - Solid 2 is stable. The runtime pair (`solid-js`, `@solidjs/web`) and the JSX
  plugin (`@solidjs/vite-plugin`) move to stable pins in the pnpm catalog, and
  every package's Solid peer now resolves to `solid-js`/`@solidjs/web` **2.0.4**
  instead of a `2.0.0-rc.x` prerelease.

  Published `peerDependencies` text changes because the peers are `catalog:` and
  the catalog is now an exact stable pin: the substituted peer is `2.0.4`, not a
  range. The prerelease `babel-preset-solid` dependency is retired (no stable 2.x
  exists); the compiler is pulled transitively by `@solidjs/vite-plugin` and is
  never pinned or overridden directly. Support window: `2.0.0` / `2.0.2` / `2.0.4`
  (`peerRange ^2.0.0`), tested in nightly CI.

  Mostly behavior-preserving: the prerelease-to-stable pin move is not an API change.
  One fix rides along: `@solidiom/message-scroller` no longer attaches its scroll
  anchor from a JSX `ref` callback — Solid 2 stable throws
  `[CLEANUP_IN_FORBIDDEN_SCOPE]` for `onCleanup` registered there, so `MessageScroller.Root`
  crashed on mount. Attachment now happens in a `createEffect` (owner scope). This was
  the single behavior change the stable runtime surfaced across the primitive surface.
  `@solidiom/astrojs-solid-next` carries its own changeset (compiler dep rename + peer narrowing).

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

## 0.4.2

### Patch Changes

- [`04f0829`](https://github.com/solidiom/core/commit/04f0829e58575e7462dd236f0959f2246db604c0) - Bump the Solid 2 rolling prerelease window to `2.0.0-rc.7` (latest on npm, published 2026-09-09).

  - `solid-js` and `@solidjs/web` pinned to `2.0.0-rc.7` (was `2.0.0-rc.1`).
  - `babel-preset-solid` stays pinned to `2.0.0-rc.2` — the compiler version line lags the runtime.
  - `@solidjs/testing-library` bumped to `1.0.0-beta.3`.
  - `@solidjs/router` in the templates stays at `0.17.0-next.6`, the newest 0.x prerelease compatible with Solid 2; Router `2.0.0-next.23` removes the templates' `Router`, `Route`, and `A` APIs and requires a separate routing-architecture migration.

  The workspace dependency graph and Solid compatibility window were refreshed together and validated against the repository's build, typecheck, and test gates.

## 0.4.1

### Patch Changes

- Correct the published Solid peer dependency ranges. All packages now declare `solid-js`, `@solidjs/web`, and `babel-preset-solid` via the shared pnpm catalog, locked to `>=2.0.0-rc.1 <3.0.0`.

  Previously some 0.4.0 packages advertised a `>=2.0.0-beta` peer range (or the catalog resolved to a beta) even though they were built and tested against the Solid 2 RC. Consumers now receive a peer range that matches the version these packages are actually built against.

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

## 0.1.0

### Minor Changes

- [`c134eb6`](https://github.com/solidiom/core/commit/c134eb684446a47195a19cf7928e0c84ee475278) Thanks [@devx](https://github.com/devx)! - Add the canonical recipe contract's semantic vocabulary and the Tailwind theme contract.

  `@solidiom/runtime` now exports the semantic attribute vocabulary that was previously implicit in `applySemanticAttrs` and duplicated as hand-maintained allowlists in the audit tooling: `SEMANTIC_ATTRIBUTES` (14 attributes), `SEMANTIC_FLAGS` (8 boolean flags), `SEMANTIC_ORIENTATIONS`, `SEMANTIC_SIDES`, `SEMANTIC_SIZES`, `SCOPE_STATES` (35 known scopes: 33 stateful plus stateless Badge and Toast), `COMPOSITE_SCOPES`, `VOCABULARY_EXCEPTIONS`, the `isSemanticAttribute` / `isKnownScope` / `isKnownState` / `statesForScope` / `vocabularyException` / `allStateValues` guards, and the `SemanticFlagName` type. These are additive; no existing export changed shape.

  Two consequences for consumers who style against Solidiom's data attributes:

  - `data-value` is not part of the vocabulary. The previous audit allowlist permitted it even though `applySemanticAttrs` cannot emit it, so any selector written against `data-value` was already dead. Nothing regressed here, but the attribute will not be added.
  - Nine scope/state pairs are recorded in `VOCABULARY_EXCEPTIONS` because they emit a `data-state` value that duplicates a boolean flag (`date-picker`, `data-table`, `tree`, `progress`) or encodes a compound value (`data-table` sort direction). They remain legal and emitted. Each entry names the primitive task that resolves it, so a selector relying on the duplicated `data-state` form should expect it to be withdrawn in a future major release of that primitive; prefer the boolean flag.

  `@solidiom/recipes-tailwind` adds a `./styles/theme.css` export and imports it first from `./styles`. It registers all 17 theme colour names the Tailwind recipes reference as Tailwind v4 `@theme` tokens resolving from the shared `--ui-*` namespace, with fallbacks matching `@solidiom/recipes-css`. Before this change those names were defined only in the docs application's stylesheet, so installing the package alone produced unstyled recipes and setting `--ui-primary` themed only the CSS profile. Now the two profiles agree visually with no theme installed, and setting a `--ui-*` value themes both.

  **Migration:** consumers on Tailwind v4 who already import `@solidiom/recipes-tailwind/styles` get the theme contract automatically. Consumers who import individual recipe stylesheets should add `@import "@solidiom/recipes-tailwind/styles/theme.css"` ahead of them. Tailwind v3 has no `@theme`, so v3 consumers must continue mapping the same names under `theme.extend.colors`; `THEME-003` will generate that mapping.

  `@solidiom/unocss-preset` now derives its variants from the shared vocabulary rather than a local copy, and takes `@solidiom/runtime` as a dependency. Flag/state collisions are disambiguated: the bare variant stays on the boolean flag (`uiSelected` matches `[data-selected]`) and the state form is namespaced (`uiStateSelected` matches `[data-state='selected']`). The namespaced variants exist only to cover the recorded vocabulary exceptions and will disappear when the owning primitives stop emitting a flag as a state.

  `@solidiom/recipes-unocss` now declares its lifecycle honestly. It exports `profileStatus` (`"declared"`), `implementedBy`, and separate `supportedPrimitives` and `implementedRecipes` lists so no consumer or audit can infer coverage from the declaration. The package still ships no stylesheets and no class-string recipes; `RECIPE-004` implements them.
