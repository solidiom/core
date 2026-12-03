# @solidiom/textarea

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
  - @solidiom/runtime@1.0.0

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
  - @solidiom/runtime@0.7.0

## 0.6.0

### Minor Changes

- Release all publishable workspace packages as 0.6.0.

### Patch Changes

- Updated dependencies []:
  - @solidiom/runtime@0.6.0

## 0.5.0

### Minor Changes

- [`7253b42`](https://github.com/solidiom/core/commit/7253b42359b80003b82d70ccb383193461c1b9f2) Thanks [@devx](https://github.com/devx)! - This is the workspace-wide 0.5.0 release.

### Patch Changes

- Updated dependencies [[`7253b42`](https://github.com/solidiom/core/commit/7253b42359b80003b82d70ccb383193461c1b9f2)]:
  - @solidiom/runtime@0.5.0

## 0.4.2

### Patch Changes

- Initial release of the standalone textarea primitive.
