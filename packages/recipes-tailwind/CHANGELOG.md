# @solidiom/recipes-tailwind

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

### Patch Changes

- Updated dependencies [[`2d6c172`](https://github.com/solidiom/core/commit/2d6c1728974522ca614b470a4da92288271051d4)]:
  - @solidiom/accordion@1.0.0
  - @solidiom/alert@1.0.0
  - @solidiom/avatar@1.0.0
  - @solidiom/badge@1.0.0
  - @solidiom/breadcrumb@1.0.0
  - @solidiom/button@1.0.0
  - @solidiom/card@1.0.0
  - @solidiom/checkbox@1.0.0
  - @solidiom/combobox@1.0.0
  - @solidiom/command-palette@1.0.0
  - @solidiom/data-table@1.0.0
  - @solidiom/dialog@1.0.0
  - @solidiom/field@1.0.0
  - @solidiom/input@1.0.0
  - @solidiom/kbd@1.0.0
  - @solidiom/menu@1.0.0
  - @solidiom/meter@1.0.0
  - @solidiom/navigation-menu@1.0.0
  - @solidiom/pagination@1.0.0
  - @solidiom/popover@1.0.0
  - @solidiom/progress@1.0.0
  - @solidiom/radio-group@1.0.0
  - @solidiom/resizable-panels@1.0.0
  - @solidiom/runtime@1.0.0
  - @solidiom/scroll-area@1.0.0
  - @solidiom/select@1.0.0
  - @solidiom/sheet@1.0.0
  - @solidiom/spinner@1.0.0
  - @solidiom/switch@1.0.0
  - @solidiom/tabs@1.0.0
  - @solidiom/toast@1.0.0
  - @solidiom/toolbar@1.0.0
  - @solidiom/tooltip@1.0.0

## 0.7.0

### Minor Changes

- [`729f66d`](https://github.com/solidiom/core/commit/729f66d38adbb6f044ebcaae406fe129dc414a86) Thanks [@devx](https://github.com/devx)! - Release 0.7.0. Coordinated workspace-wide minor bump: all 103 published `@solidiom/*` packages advance from `0.6.0` to `0.7.0` in lockstep.

  - **Solid 2 rolling window advanced to the `2.0.0-rc.21` tier.** The compat matrix moved through rc.20 to `{ low: 2.0.0-rc.18, mid: 2.0.0-rc.20, high: 2.0.0-rc.21 }`, with the installed toolchain pinned to `2.0.0-rc.21` (solid-js, @solidjs/web; @solidjs/signals follows transitively). The peer floor moves to `>=2.0.0-rc.18 <3.0.0`; rc.16 remains the lowest tier ever verified green, so nothing previously supported is dropped below the tested floor. `babel-preset-solid` stays at `2.0.0-rc.2` - its release line is version-decoupled from the runtime.
  - **Companion-pin refresh.** `@solidjs/testing-library` moves to `^1.0.0-rc.2` (registry `next` tag; peers `>=2.0.0-0`); node and browser suites are green on rc.2.
  - **Solid 2 GA transition tooling.** `scripts/solid2-stable-transition.mts` rewritten: it now keeps the `tools/solid-matrix.json` schema (window collapsed to the stable version, compiler resolved from npm), rewrites catalog/overrides block-scoped, verifies every version against the npm registry before writing anything, refuses prerelease input, and regenerates the lockfile.
  - **All 30 Solid Router templates migrated to `@solidjs/router@2.0.0-next.43`.** The 2.x config-API rewrite replaces `<Router>/<Route>` with `createRouter({ routes: defineRoutes([...]) })` (root as render-prop child), drops `<A>` for plain `<a>` links (`end`-match usage moves to `useLinkState().current()`), and corrects a stale `jsxImportSource: "solid-js"` in 29 template `tsconfig.json` files to `@solidjs/web`. All 30 templates verified with `tsc` + `vite build`.
  - **Toolchain repairs that make the compat matrix real.** `set-solid-version.mjs` no longer forces `babel-preset-solid` to the tier version (no such releases exist; pnpm silently ignored the dead override, so nightly tiers were testing the pinned toolchain); the compiler pin now comes from the matrix `compiler` field and every resolved version is verified against npm before being written. `update-solid-window.mts` keeps the compiler pin, verifies new versions on npm, generates a prerelease-aware peer range, and rewrites only inside `catalog:`/`overrides:` blocks. Every package `test` script now points at the shared root vitest config so the node lanes actually apply the browser-test exclusion.
  - **E2E and CI hardening.** Docs e2e `webServer` made spawnable and port-configurable; webkit coverage restored, dead parity wiring removed, and load flakes fixed. Site Astro sources reformatted under prettier-plugin-astro 1.1.0.

### Patch Changes

- Updated dependencies [[`729f66d`](https://github.com/solidiom/core/commit/729f66d38adbb6f044ebcaae406fe129dc414a86)]:
  - @solidiom/accordion@0.7.0
  - @solidiom/alert@0.7.0
  - @solidiom/avatar@0.7.0
  - @solidiom/badge@0.7.0
  - @solidiom/breadcrumb@0.7.0
  - @solidiom/button@0.7.0
  - @solidiom/card@0.7.0
  - @solidiom/checkbox@0.7.0
  - @solidiom/combobox@0.7.0
  - @solidiom/command-palette@0.7.0
  - @solidiom/data-table@0.7.0
  - @solidiom/dialog@0.7.0
  - @solidiom/field@0.7.0
  - @solidiom/input@0.7.0
  - @solidiom/kbd@0.7.0
  - @solidiom/menu@0.7.0
  - @solidiom/meter@0.7.0
  - @solidiom/navigation-menu@0.7.0
  - @solidiom/pagination@0.7.0
  - @solidiom/popover@0.7.0
  - @solidiom/progress@0.7.0
  - @solidiom/radio-group@0.7.0
  - @solidiom/resizable-panels@0.7.0
  - @solidiom/runtime@0.7.0
  - @solidiom/scroll-area@0.7.0
  - @solidiom/select@0.7.0
  - @solidiom/sheet@0.7.0
  - @solidiom/spinner@0.7.0
  - @solidiom/switch@0.7.0
  - @solidiom/tabs@0.7.0
  - @solidiom/toast@0.7.0
  - @solidiom/toolbar@0.7.0
  - @solidiom/tooltip@0.7.0

## 0.6.0

### Minor Changes

- Release all publishable workspace packages as 0.6.0.

### Patch Changes

- Updated dependencies []:
  - @solidiom/accordion@0.6.0
  - @solidiom/alert@0.6.0
  - @solidiom/avatar@0.6.0
  - @solidiom/badge@0.6.0
  - @solidiom/breadcrumb@0.6.0
  - @solidiom/button@0.6.0
  - @solidiom/card@0.6.0
  - @solidiom/checkbox@0.6.0
  - @solidiom/combobox@0.6.0
  - @solidiom/command-palette@0.6.0
  - @solidiom/data-table@0.6.0
  - @solidiom/dialog@0.6.0
  - @solidiom/field@0.6.0
  - @solidiom/input@0.6.0
  - @solidiom/kbd@0.6.0
  - @solidiom/menu@0.6.0
  - @solidiom/meter@0.6.0
  - @solidiom/navigation-menu@0.6.0
  - @solidiom/pagination@0.6.0
  - @solidiom/popover@0.6.0
  - @solidiom/progress@0.6.0
  - @solidiom/radio-group@0.6.0
  - @solidiom/resizable-panels@0.6.0
  - @solidiom/runtime@0.6.0
  - @solidiom/scroll-area@0.6.0
  - @solidiom/select@0.6.0
  - @solidiom/sheet@0.6.0
  - @solidiom/spinner@0.6.0
  - @solidiom/switch@0.6.0
  - @solidiom/tabs@0.6.0
  - @solidiom/toast@0.6.0
  - @solidiom/toolbar@0.6.0
  - @solidiom/tooltip@0.6.0

## 0.5.0

### Minor Changes

- [`7253b42`](https://github.com/solidiom/core/commit/7253b42359b80003b82d70ccb383193461c1b9f2) Thanks [@devx](https://github.com/devx)! - This is the workspace-wide 0.5.0 release.

### Patch Changes

- Updated dependencies [[`7253b42`](https://github.com/solidiom/core/commit/7253b42359b80003b82d70ccb383193461c1b9f2)]:
  - @solidiom/accordion@0.5.0
  - @solidiom/alert@0.5.0
  - @solidiom/avatar@0.5.0
  - @solidiom/badge@0.5.0
  - @solidiom/breadcrumb@0.5.0
  - @solidiom/button@0.5.0
  - @solidiom/card@0.5.0
  - @solidiom/checkbox@0.5.0
  - @solidiom/combobox@0.5.0
  - @solidiom/command-palette@0.5.0
  - @solidiom/data-table@0.5.0
  - @solidiom/dialog@0.5.0
  - @solidiom/field@0.5.0
  - @solidiom/input@0.5.0
  - @solidiom/kbd@0.5.0
  - @solidiom/menu@0.5.0
  - @solidiom/meter@0.5.0
  - @solidiom/navigation-menu@0.5.0
  - @solidiom/pagination@0.5.0
  - @solidiom/popover@0.5.0
  - @solidiom/progress@0.5.0
  - @solidiom/radio-group@0.5.0
  - @solidiom/resizable-panels@0.5.0
  - @solidiom/runtime@0.5.0
  - @solidiom/scroll-area@0.5.0
  - @solidiom/select@0.5.0
  - @solidiom/sheet@0.5.0
  - @solidiom/spinner@0.5.0
  - @solidiom/switch@0.5.0
  - @solidiom/tabs@0.5.0
  - @solidiom/toast@0.5.0
  - @solidiom/toolbar@0.5.0
  - @solidiom/tooltip@0.5.0

## 0.4.2

### Patch Changes

- Updated dependencies [[`04f0829`](https://github.com/solidiom/core/commit/04f0829e58575e7462dd236f0959f2246db604c0)]:
  - @solidiom/runtime@0.4.2
  - @solidiom/accordion@0.4.2
  - @solidiom/alert@0.4.2
  - @solidiom/avatar@0.4.2
  - @solidiom/badge@0.4.2
  - @solidiom/breadcrumb@0.4.2
  - @solidiom/button@0.4.2
  - @solidiom/card@0.4.2
  - @solidiom/checkbox@0.4.2
  - @solidiom/combobox@0.4.2
  - @solidiom/command-palette@0.4.2
  - @solidiom/data-table@0.4.2
  - @solidiom/dialog@0.4.2
  - @solidiom/field@0.4.2
  - @solidiom/input@0.4.2
  - @solidiom/kbd@0.4.2
  - @solidiom/menu@0.4.2
  - @solidiom/meter@0.4.2
  - @solidiom/navigation-menu@0.4.2
  - @solidiom/pagination@0.4.2
  - @solidiom/popover@0.4.2
  - @solidiom/progress@0.4.2
  - @solidiom/radio-group@0.4.2
  - @solidiom/resizable-panels@0.4.2
  - @solidiom/scroll-area@0.4.2
  - @solidiom/select@0.4.2
  - @solidiom/sheet@0.4.2
  - @solidiom/spinner@0.4.2
  - @solidiom/switch@0.4.2
  - @solidiom/tabs@0.4.2
  - @solidiom/toast@0.4.2
  - @solidiom/toolbar@0.4.2
  - @solidiom/tooltip@0.4.2

## 0.4.1

### Patch Changes

- Correct the published Solid peer dependency ranges. All packages now declare `solid-js`, `@solidjs/web`, and `babel-preset-solid` via the shared pnpm catalog, locked to `>=2.0.0-rc.1 <3.0.0`.

  Previously some 0.4.0 packages advertised a `>=2.0.0-beta` peer range (or the catalog resolved to a beta) even though they were built and tested against the Solid 2 RC. Consumers now receive a peer range that matches the version these packages are actually built against.

- Updated dependencies []:
  - @solidiom/accordion@0.4.1
  - @solidiom/alert@0.4.1
  - @solidiom/avatar@0.4.1
  - @solidiom/badge@0.4.1
  - @solidiom/breadcrumb@0.4.1
  - @solidiom/button@0.4.1
  - @solidiom/card@0.4.1
  - @solidiom/checkbox@0.4.1
  - @solidiom/combobox@0.4.1
  - @solidiom/command-palette@0.4.1
  - @solidiom/data-table@0.4.1
  - @solidiom/dialog@0.4.1
  - @solidiom/field@0.4.1
  - @solidiom/input@0.4.1
  - @solidiom/kbd@0.4.1
  - @solidiom/menu@0.4.1
  - @solidiom/meter@0.4.1
  - @solidiom/navigation-menu@0.4.1
  - @solidiom/pagination@0.4.1
  - @solidiom/popover@0.4.1
  - @solidiom/progress@0.4.1
  - @solidiom/radio-group@0.4.1
  - @solidiom/resizable-panels@0.4.1
  - @solidiom/runtime@0.4.1
  - @solidiom/scroll-area@0.4.1
  - @solidiom/select@0.4.1
  - @solidiom/sheet@0.4.1
  - @solidiom/spinner@0.4.1
  - @solidiom/switch@0.4.1
  - @solidiom/tabs@0.4.1
  - @solidiom/toast@0.4.1
  - @solidiom/toolbar@0.4.1
  - @solidiom/tooltip@0.4.1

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

### Patch Changes

- Updated dependencies []:
  - @solidiom/accordion@0.4.0
  - @solidiom/alert@0.4.0
  - @solidiom/avatar@0.4.0
  - @solidiom/badge@0.4.0
  - @solidiom/breadcrumb@0.4.0
  - @solidiom/button@0.4.0
  - @solidiom/card@0.4.0
  - @solidiom/checkbox@0.4.0
  - @solidiom/combobox@0.4.0
  - @solidiom/command-palette@0.4.0
  - @solidiom/data-table@0.4.0
  - @solidiom/dialog@0.4.0
  - @solidiom/field@0.4.0
  - @solidiom/input@0.4.0
  - @solidiom/kbd@0.4.0
  - @solidiom/menu@0.4.0
  - @solidiom/meter@0.4.0
  - @solidiom/navigation-menu@0.4.0
  - @solidiom/pagination@0.4.0
  - @solidiom/popover@0.4.0
  - @solidiom/progress@0.4.0
  - @solidiom/radio-group@0.4.0
  - @solidiom/resizable-panels@0.4.0
  - @solidiom/runtime@0.4.0
  - @solidiom/scroll-area@0.4.0
  - @solidiom/select@0.4.0
  - @solidiom/sheet@0.4.0
  - @solidiom/spinner@0.4.0
  - @solidiom/switch@0.4.0
  - @solidiom/tabs@0.4.0
  - @solidiom/toast@0.4.0
  - @solidiom/toolbar@0.4.0
  - @solidiom/tooltip@0.4.0

## 0.3.0

### Minor Changes

- Beta release 0.3.0

  - Resolved offline smoke-test fixture errors (verdaccio publish conflicts,
    pnpm integrity check failures).
  - Eliminated E2E test hydration-timing flakiness across all browser projects.
  - All CI gates pass: smoke-create-prep, site-e2e, and the full test surface.

### Patch Changes

- Updated dependencies []:
  - @solidiom/accordion@0.3.0
  - @solidiom/alert@0.3.0
  - @solidiom/avatar@0.3.0
  - @solidiom/badge@0.3.0
  - @solidiom/breadcrumb@0.3.0
  - @solidiom/button@0.3.0
  - @solidiom/card@0.3.0
  - @solidiom/checkbox@0.3.0
  - @solidiom/combobox@0.3.0
  - @solidiom/command-palette@0.3.0
  - @solidiom/data-table@0.3.0
  - @solidiom/dialog@0.3.0
  - @solidiom/field@0.3.0
  - @solidiom/input@0.3.0
  - @solidiom/kbd@0.3.0
  - @solidiom/menu@0.3.0
  - @solidiom/meter@0.3.0
  - @solidiom/navigation-menu@0.3.0
  - @solidiom/pagination@0.3.0
  - @solidiom/popover@0.3.0
  - @solidiom/progress@0.3.0
  - @solidiom/radio-group@0.3.0
  - @solidiom/resizable-panels@0.3.0
  - @solidiom/runtime@0.3.0
  - @solidiom/scroll-area@0.3.0
  - @solidiom/select@0.3.0
  - @solidiom/sheet@0.3.0
  - @solidiom/spinner@0.3.0
  - @solidiom/switch@0.3.0
  - @solidiom/tabs@0.3.0
  - @solidiom/toast@0.3.0
  - @solidiom/toolbar@0.3.0
  - @solidiom/tooltip@0.3.0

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

- [`797c1b7`](https://github.com/solidiom/core/commit/797c1b7c492a4a89d0c80af70c35c66510c65f00) Thanks [@devx](https://github.com/devx)! - Implement the Tailwind emitter (RECIPE-003). Every recipe in `@solidiom/recipes-tailwind` — all 13 shipped scopes — is now generated from `tools/recipe-contract-definitions.ts` by `tools/recipe-emit-tailwind.ts` (`pnpm run recipe:emit:tailwind[:check]`) rather than hand-authored, using a declaration-to-Tailwind-utility mapping table (`tools/recipe-emit-tailwind-utilities.ts`) that falls back to Tailwind's arbitrary-value syntax for a value outside the default scale rather than dropping it silently.

  `packages/recipes-tailwind/src/styles/theme.css` gains `--radius-*` and `--shadow-*` `@theme` registrations, three intent-hover colours (`primary-hover`, `secondary-hover`, `destructive-hover`), an `overlay` colour, and the twelve status identities (`info`/`success`/`warning`/`danger` × base/surface/border) — closing every `tailwind`-namespace token gap that existed while the emitter was pending. `theme.css` itself remains hand-maintained until `THEME-003`.

  Because the CSS and Tailwind emitters share the same canonical definitions and cascade-resolution code (`tools/recipe-emit-core.ts`), this migration carries the same fixes and the same visible changes as `@solidiom/recipes-css`'s RECIPE-002 release: `Button`'s variants and compound variants now render correctly instead of silently falling back to the default, `Switch`'s thumb animates via its own `data-state` instead of an unexpressible ancestor selector, and `Alert`'s dead wrapper class is removed. The previous hand-written `buttonVariants` used Tailwind opacity modifiers for hover states (`hover:bg-primary/90`, `hover:bg-destructive/90`, `hover:bg-secondary/80`); the canonical contract has no opacity-modifier declaration form, so the generated output uses the new `primary-hover`/`destructive-hover`/`secondary-hover` token identities (`hover:bg-primary-hover`, etc.) instead — a distinct, designer-controlled hover colour rather than an opacity-derived one.

### Patch Changes

- [`15c124a`](https://github.com/solidiom/core/commit/15c124a3073b1c609f9fa809f28786185d213aec) Thanks [@devx](https://github.com/devx)! - Extend recipe audits to cross-profile coverage/state/exception parity and computed-style parity, and fix three defects the new checks found (RECIPE-005).

  New `tools/audit-recipe-parity.ts` (`pnpm run audit:recipe-parity`) is driven by the canonical definitions in `tools/recipe-contract-definitions.ts` rather than by comparing a profile's CSS to its own TSX, which is what `tools/audit-recipe-dual-emission.ts` already did and continues to do. The new audit asserts: every declared slot and state actually appears in each profile's stylesheet (not merely that whatever the stylesheet contains is rendered by the wrapper); a `.variants.ts` class-string module exists if and only if the scope declares a `variants` axis; a declared `adapter`-owned slot's `adapterOwnedProperties` are genuinely absent from that profile's own ruleset for the slot; and all three profiles cover the same scopes, slots, and states as each other.

  New `tests/recipe-parity/` (`pnpm run test:recipe-parity`) renders each profile's hand-written wrapper component with its own resolved stylesheet injected, in a real browser, and compares `getComputedStyle` across profiles — the assertion contract §6 specifies ("parity is asserted on computed style over a rendered fixture, not on generated strings") and that nothing previously implemented. Currently covers `badge` and `button`, the two scopes with a `variants` axis.

  Building this harness found and fixed three real defects, none introduced by this change:

  - `tools/recipe-emit-tailwind.ts`'s `renderVariantsModule` accumulated a variant or compound value's utilities incorrectly when a value produced more than one rule (a base rule and a separate `:hover` pseudo rule) — the second rule silently overwrote the first instead of merging with it. Every `recipes-tailwind` variant with a `:hover` declaration (`badge`'s four variants, `button`'s `default` state pair) rendered only its hover fill; the base background and text color were dropped. Fixed to accumulate every rule's utilities per value.
  - `packages/recipes-tailwind/src/styles/theme.css`'s `--color-primary-hover` fallback (`hsl(222 47% 18%)`) did not match `recipes-css`/`recipes-unocss`'s fallback for the same token identity (`hsl(222 47% 20%)`); corrected to match.
  - A compound variant's utility could lose to a size class's utility on the same property when Tailwind v4 ordered the two utility groups differently in its compiled stylesheet, regardless of source order — see the follow-up changeset for the `tailwind-merge` fix.

  Both new checks run in `gate:phase1`; the computed-style suite additionally runs in `ci.yml`'s `test-browser` job.

- [`87c635f`](https://github.com/solidiom/core/commit/87c635ffeb8ae28cf081b6d1a539d4daad9ce18a) Thanks [@devx](https://github.com/devx)! - Preserve `src`/`source` parity and package-export completeness for recipe packages, and enforce both in CI (RECIPE-006).

  Each recipe package's `tsup.config.ts` copied `src/` to `source/` in an `onSuccess` hook whose `copyDir` helper swallowed every error and never cleared the destination first — a failed copy could report a successful build, and a file removed from `src/` would linger in `source/` indefinitely. `copyDir` now clears `source/` before copying and lets a copy failure fail the build.

  New `tools/audit-recipe-source-parity.ts` (`pnpm run audit:recipe-source-parity`) asserts, per package: `source/` is byte-identical to `src/` (excluding `.test.ts`/`.spec.ts`, matching the copy step's own exclusion) with no orphaned files, and every `src/styles/*.css` stylesheet has a matching `package.json` `exports` subpath entry (and vice versa). This is the check that previously did not exist anywhere in the repo — `src`/`source` parity was verified only for `dialog`, `select`, `calendar`, and `carousel` via `tests/package-source-parity`, which now also covers all three recipe packages.

  `@solidiom/recipes-unocss` gains a `src/meta.ts` module (previously its `recipeProfile`/`supportedPrimitives` exports were inlined in `src/index.ts`), matching the other two profiles' layout.

  Both checks run in `gate:phase1` and in `ci.yml`'s `build` job.

- [`23d0aee`](https://github.com/solidiom/core/commit/23d0aeeee28fb81a0d060e6c345d21d096965753) Thanks [@devx](https://github.com/devx)! - Stop the Tailwind emitter from injecting a `line-height` no canonical definition declared.

  `tools/recipe-emit-tailwind-utilities.ts` mapped every `font-size` declaration onto Tailwind's named `text-*` step (`0.875rem` → `text-sm`, `1rem` → `text-base`, `1.125rem` → `text-lg`). Those named utilities also set `line-height` — `text-sm` compiles to `font-size: 0.875rem; line-height: calc(1.25 / 0.875)` — so the Tailwind profile silently acquired a property its recipe definition never declared, while the `css` and `unocss` profiles emitted a bare `font-size` and left line-height inherited. Wherever a definition sized text without pairing an explicit `line-height`, the three profiles disagreed on the computed line box; with `height: auto` that surfaced directly as a differing computed `height`. This was the follow-up gap recorded in `docs/contracts/recipe-contract.md` §10.

  The new `fontSizeUtility` decides per declaration group rather than per value. When the group also declares a `line-height`, the named step stays: the bundled value is a property the definition genuinely declared, and the group's own `leading-*` utility overrides it with the declared value. When no `line-height` is present, the emitter falls back to the arbitrary `text-[0.875rem]` form, which sets `font-size` alone — generalizing the spelling `0.8125rem` already used for lacking a named step. `declarationToUtilities` takes the surrounding declaration group as a third argument to make this decision, defaulting to an empty group so a lone declaration gets the conservative spelling.

  This regenerates 13 declarations across 7 scopes — `accordion`, `button` (all of `sm`/`md`/`lg`, not only `sm`/`md` as §10 recorded), `dialog`, `menu`, `select`, `tabs`, and `toast`. `alert`, `badge`, and `tooltip` already paired `font-size` with `line-height` and emit byte-identical output. Computed `font-size` is unchanged everywhere; only the undeclared `line-height` is no longer emitted.

  Two regression guards, deliberately at different levels. `tools/recipe-emit-tailwind-utilities.test.ts` sweeps every definition in `tools/recipe-contract-definitions.ts` and fails if any group without a `line-height` emits a line-height-bundling utility, naming each offending scope and part — so a scope added later that sizes text without a line-height fails automatically. `tests/recipe-parity/button.browser.test.tsx` adds a computed-style assertion that the Tailwind profile's button line-height matches a bare control at the same font-size, proving the recipe contributes none.

  That browser test's `"link"+"md"` case continues to assert `padding` and `border-radius` parity across profiles but deliberately does not compare `height`. The compound sets `height: auto`, so its computed height depends on the base reset rather than the recipe: the parity harness compiles the Tailwind profile with `@import "tailwindcss"`, whose Preflight sets `line-height: 1.5`, while the other two profiles inject only their recipe stylesheet and inherit `line-height: normal`. No recipe change can reconcile that, and the recipe-owned half of the gap is covered by the two guards above. The `sm`/`md`/`lg` size assertions still compare `height`, since those declare an explicit height.

- [`58f5ec3`](https://github.com/solidiom/core/commit/58f5ec37e54a4488d41e9272768a0c63b92f1cfa) Thanks [@devx](https://github.com/devx)! - Fix Tailwind compound-variant utility conflicts by merging generated class strings with `tailwind-merge`.

  `tools/recipe-emit-tailwind.ts`'s generated `<scope>Variants()` functions (`badgeVariants`, `buttonVariants`) concatenated a matched variant, size, and compound's Tailwind utilities in declaration order via `class-variance-authority`'s `cva()`. `cva()` assumes the last class wins a conflict, but Tailwind v4's compiled stylesheet orders utilities by its own internal grouping and scale value, not by the order classes appear in the `class` attribute — so a compound variant's override (e.g. `button`'s `"link"` + `"md"` compound setting `padding: 0`) could lose to an earlier-registered utility on the same property (`"md"`'s `padding: 0.5rem 1rem`) regardless of `compoundVariants` array order.

  Each generated `.variants.ts` module now keeps its `cva()` call internal (renamed `<scope>VariantsCva`) and exports `<scope>Variants()` as a thin wrapper that pipes the result through `tailwind-merge`'s `twMerge()`, which understands Tailwind's utility groups and resolves the conflict the way the `css`/`unocss` profiles' cascade-based stylesheets already do. `@solidiom/recipes-tailwind` gains `tailwind-merge` as a runtime dependency, bundled into `dist/index.js` alongside `class-variance-authority`.

  `tools/recipe-emit-tailwind-utilities.ts`'s `boxUtility` reverts to emitting the `p-*`/`m-*` shorthand for a uniform padding/margin value (rather than always forcing the `py-*`/`px-*` axis form) — that was a narrower workaround for the same underlying conflict, now superseded by the general fix above. Generated `@apply` stylesheets are unaffected by either change (they use real CSS selectors with normal specificity, not concatenated utility classes), and are cosmetically simplified back to the shorthand form.

  `tests/recipe-parity/button.browser.test.tsx`'s `"link"+"md"` compound-variant test now asserts real `padding` and `border-radius` parity across all three profiles instead of documenting the conflict as a known gap.

  Implementing this surfaced a separate, unrelated defect, tracked as a follow-up rather than fixed here: `tools/recipe-emit-tailwind-utilities.ts` maps a bare `font-size` declaration to Tailwind's `text-*` utilities, which bundle an opinionated `line-height` a canonical definition may not have declared. This makes `height: auto` compute differently between profiles wherever a definition sets `font-size` without an explicit `line-height` (at least `accordion`, `button`'s `"sm"`/`"md"` sizes, `dialog`, `menu`, `select`, `tabs`, `toast`) — see the "NEW KNOWN GAP" comment in `tests/recipe-parity/button.browser.test.tsx` and `docs/contracts/recipe-contract.md` §10.

- Updated dependencies [[`c134eb6`](https://github.com/solidiom/core/commit/c134eb684446a47195a19cf7928e0c84ee475278), [`71e20e7`](https://github.com/solidiom/core/commit/71e20e756dae0ac848c6820d4d2dabbacd510202), [`71e20e7`](https://github.com/solidiom/core/commit/71e20e756dae0ac848c6820d4d2dabbacd510202), [`0893352`](https://github.com/solidiom/core/commit/08933526925307bead1f90f23db7a4dceffc7c8e)]:
  - @solidiom/runtime@0.1.0
  - @solidiom/dialog@0.1.0
  - @solidiom/button@0.0.1
  - @solidiom/navigation-menu@0.0.1
  - @solidiom/accordion@0.0.1
  - @solidiom/alert@0.0.1
  - @solidiom/avatar@0.0.1
  - @solidiom/badge@0.0.1
  - @solidiom/breadcrumb@0.0.1
  - @solidiom/card@0.0.1
  - @solidiom/checkbox@0.0.1
  - @solidiom/combobox@0.0.1
  - @solidiom/command-palette@0.0.1
  - @solidiom/data-table@0.0.1
  - @solidiom/field@0.0.1
  - @solidiom/input@0.0.1
  - @solidiom/kbd@0.0.1
  - @solidiom/menu@0.0.1
  - @solidiom/meter@0.0.1
  - @solidiom/pagination@0.0.1
  - @solidiom/popover@0.0.1
  - @solidiom/progress@0.0.1
  - @solidiom/radio-group@0.0.1
  - @solidiom/resizable-panels@0.0.1
  - @solidiom/scroll-area@0.0.1
  - @solidiom/select@0.1.0
  - @solidiom/sheet@0.0.1
  - @solidiom/spinner@0.0.1
  - @solidiom/switch@0.0.1
  - @solidiom/tabs@0.0.1
  - @solidiom/toast@0.0.1
  - @solidiom/toolbar@0.0.1
  - @solidiom/tooltip@0.0.1
