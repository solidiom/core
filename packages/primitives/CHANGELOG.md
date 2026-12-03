# @solidiom/primitives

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
  - @solidiom/alert-dialog@1.0.0
  - @solidiom/alert@1.0.0
  - @solidiom/app-shell@1.0.0
  - @solidiom/aspect-ratio@1.0.0
  - @solidiom/attachment@1.0.0
  - @solidiom/avatar-group@1.0.0
  - @solidiom/avatar@1.0.0
  - @solidiom/badge@1.0.0
  - @solidiom/banner@1.0.0
  - @solidiom/breadcrumb@1.0.0
  - @solidiom/button@1.0.0
  - @solidiom/calendar@1.0.0
  - @solidiom/card@1.0.0
  - @solidiom/carousel@1.0.0
  - @solidiom/chart@1.0.0
  - @solidiom/chat-composer@1.0.0
  - @solidiom/chat-layout@1.0.0
  - @solidiom/chat-message-metadata@1.0.0
  - @solidiom/chat-message@1.0.0
  - @solidiom/chat-system-message@1.0.0
  - @solidiom/chat-tool-calls@1.0.0
  - @solidiom/checkbox@1.0.0
  - @solidiom/code-block@1.0.0
  - @solidiom/collapsible@1.0.0
  - @solidiom/combobox@1.0.0
  - @solidiom/command-palette@1.0.0
  - @solidiom/context-menu@1.0.0
  - @solidiom/data-table@1.0.0
  - @solidiom/date-picker@1.0.0
  - @solidiom/date-range-input@1.0.0
  - @solidiom/dialog@1.0.0
  - @solidiom/direction@1.0.0
  - @solidiom/drawer@1.0.0
  - @solidiom/empty-state@1.0.0
  - @solidiom/field@1.0.0
  - @solidiom/file-input@1.0.0
  - @solidiom/grid@1.0.0
  - @solidiom/hover-card@1.0.0
  - @solidiom/input-group@1.0.0
  - @solidiom/input-otp@1.0.0
  - @solidiom/input@1.0.0
  - @solidiom/kbd@1.0.0
  - @solidiom/label@1.0.0
  - @solidiom/lightbox@1.0.0
  - @solidiom/link@1.0.0
  - @solidiom/listbox@1.0.0
  - @solidiom/mega-menu@1.0.0
  - @solidiom/menu@1.0.0
  - @solidiom/menubar@1.0.0
  - @solidiom/message-scroller@1.0.0
  - @solidiom/meter@1.0.0
  - @solidiom/multi-selector@1.0.0
  - @solidiom/navigation-menu@1.0.0
  - @solidiom/number-input@1.0.0
  - @solidiom/pagination@1.0.0
  - @solidiom/popover@1.0.0
  - @solidiom/progress@1.0.0
  - @solidiom/questionnaire@1.0.0
  - @solidiom/radio-group@1.0.0
  - @solidiom/resizable-panels@1.0.0
  - @solidiom/scroll-area@1.0.0
  - @solidiom/segmented-control@1.0.0
  - @solidiom/select@1.0.0
  - @solidiom/separator@1.0.0
  - @solidiom/sheet@1.0.0
  - @solidiom/sidebar@1.0.0
  - @solidiom/skeleton@1.0.0
  - @solidiom/slider@1.0.0
  - @solidiom/spinner@1.0.0
  - @solidiom/stack@1.0.0
  - @solidiom/status-dot@1.0.0
  - @solidiom/switch@1.0.0
  - @solidiom/table@1.0.0
  - @solidiom/tabs@1.0.0
  - @solidiom/textarea@1.0.0
  - @solidiom/time-input@1.0.0
  - @solidiom/toast@1.0.0
  - @solidiom/toggle-group@1.0.0
  - @solidiom/toggle@1.0.0
  - @solidiom/tokenizer@1.0.0
  - @solidiom/toolbar@1.0.0
  - @solidiom/tooltip@1.0.0
  - @solidiom/tree@1.0.0
  - @solidiom/typography@1.0.0
  - @solidiom/virtual-list@1.0.0
  - @solidiom/visually-hidden@1.0.0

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
  - @solidiom/alert-dialog@0.7.0
  - @solidiom/app-shell@0.7.0
  - @solidiom/aspect-ratio@0.7.0
  - @solidiom/attachment@0.7.0
  - @solidiom/avatar@0.7.0
  - @solidiom/avatar-group@0.7.0
  - @solidiom/badge@0.7.0
  - @solidiom/banner@0.7.0
  - @solidiom/breadcrumb@0.7.0
  - @solidiom/button@0.7.0
  - @solidiom/calendar@0.7.0
  - @solidiom/card@0.7.0
  - @solidiom/carousel@0.7.0
  - @solidiom/chart@0.7.0
  - @solidiom/chat-composer@0.7.0
  - @solidiom/chat-layout@0.7.0
  - @solidiom/chat-message@0.7.0
  - @solidiom/chat-message-metadata@0.7.0
  - @solidiom/chat-system-message@0.7.0
  - @solidiom/chat-tool-calls@0.7.0
  - @solidiom/checkbox@0.7.0
  - @solidiom/code-block@0.7.0
  - @solidiom/collapsible@0.7.0
  - @solidiom/combobox@0.7.0
  - @solidiom/command-palette@0.7.0
  - @solidiom/context-menu@0.7.0
  - @solidiom/data-table@0.7.0
  - @solidiom/date-picker@0.7.0
  - @solidiom/date-range-input@0.7.0
  - @solidiom/dialog@0.7.0
  - @solidiom/direction@0.7.0
  - @solidiom/drawer@0.7.0
  - @solidiom/empty-state@0.7.0
  - @solidiom/field@0.7.0
  - @solidiom/file-input@0.7.0
  - @solidiom/grid@0.7.0
  - @solidiom/hover-card@0.7.0
  - @solidiom/input@0.7.0
  - @solidiom/input-group@0.7.0
  - @solidiom/input-otp@0.7.0
  - @solidiom/kbd@0.7.0
  - @solidiom/label@0.7.0
  - @solidiom/lightbox@0.7.0
  - @solidiom/link@0.7.0
  - @solidiom/listbox@0.7.0
  - @solidiom/mega-menu@0.7.0
  - @solidiom/menu@0.7.0
  - @solidiom/menubar@0.7.0
  - @solidiom/message-scroller@0.7.0
  - @solidiom/meter@0.7.0
  - @solidiom/multi-selector@0.7.0
  - @solidiom/navigation-menu@0.7.0
  - @solidiom/number-input@0.7.0
  - @solidiom/pagination@0.7.0
  - @solidiom/popover@0.7.0
  - @solidiom/progress@0.7.0
  - @solidiom/questionnaire@0.7.0
  - @solidiom/radio-group@0.7.0
  - @solidiom/resizable-panels@0.7.0
  - @solidiom/scroll-area@0.7.0
  - @solidiom/segmented-control@0.7.0
  - @solidiom/select@0.7.0
  - @solidiom/separator@0.7.0
  - @solidiom/sheet@0.7.0
  - @solidiom/sidebar@0.7.0
  - @solidiom/skeleton@0.7.0
  - @solidiom/slider@0.7.0
  - @solidiom/spinner@0.7.0
  - @solidiom/stack@0.7.0
  - @solidiom/status-dot@0.7.0
  - @solidiom/switch@0.7.0
  - @solidiom/table@0.7.0
  - @solidiom/tabs@0.7.0
  - @solidiom/textarea@0.7.0
  - @solidiom/time-input@0.7.0
  - @solidiom/toast@0.7.0
  - @solidiom/toggle@0.7.0
  - @solidiom/toggle-group@0.7.0
  - @solidiom/tokenizer@0.7.0
  - @solidiom/toolbar@0.7.0
  - @solidiom/tooltip@0.7.0
  - @solidiom/tree@0.7.0
  - @solidiom/typography@0.7.0
  - @solidiom/virtual-list@0.7.0
  - @solidiom/visually-hidden@0.7.0

## 0.6.0

### Minor Changes

- Release all publishable workspace packages as 0.6.0.

### Patch Changes

- Updated dependencies []:
  - @solidiom/accordion@0.6.0
  - @solidiom/alert@0.6.0
  - @solidiom/alert-dialog@0.6.0
  - @solidiom/app-shell@0.6.0
  - @solidiom/aspect-ratio@0.6.0
  - @solidiom/attachment@0.6.0
  - @solidiom/avatar@0.6.0
  - @solidiom/avatar-group@0.6.0
  - @solidiom/badge@0.6.0
  - @solidiom/banner@0.6.0
  - @solidiom/breadcrumb@0.6.0
  - @solidiom/button@0.6.0
  - @solidiom/calendar@0.6.0
  - @solidiom/card@0.6.0
  - @solidiom/carousel@0.6.0
  - @solidiom/chart@0.6.0
  - @solidiom/chat-composer@0.6.0
  - @solidiom/chat-layout@0.6.0
  - @solidiom/chat-message@0.6.0
  - @solidiom/chat-message-metadata@0.6.0
  - @solidiom/chat-system-message@0.6.0
  - @solidiom/chat-tool-calls@0.6.0
  - @solidiom/checkbox@0.6.0
  - @solidiom/code-block@0.6.0
  - @solidiom/collapsible@0.6.0
  - @solidiom/combobox@0.6.0
  - @solidiom/command-palette@0.6.0
  - @solidiom/context-menu@0.6.0
  - @solidiom/data-table@0.6.0
  - @solidiom/date-picker@0.6.0
  - @solidiom/date-range-input@0.6.0
  - @solidiom/dialog@0.6.0
  - @solidiom/direction@0.6.0
  - @solidiom/drawer@0.6.0
  - @solidiom/empty-state@0.6.0
  - @solidiom/field@0.6.0
  - @solidiom/file-input@0.6.0
  - @solidiom/grid@0.6.0
  - @solidiom/hover-card@0.6.0
  - @solidiom/input@0.6.0
  - @solidiom/input-group@0.6.0
  - @solidiom/input-otp@0.6.0
  - @solidiom/kbd@0.6.0
  - @solidiom/label@0.6.0
  - @solidiom/lightbox@0.6.0
  - @solidiom/link@0.6.0
  - @solidiom/listbox@0.6.0
  - @solidiom/mega-menu@0.6.0
  - @solidiom/menu@0.6.0
  - @solidiom/menubar@0.6.0
  - @solidiom/message-scroller@0.6.0
  - @solidiom/meter@0.6.0
  - @solidiom/multi-selector@0.6.0
  - @solidiom/navigation-menu@0.6.0
  - @solidiom/number-input@0.6.0
  - @solidiom/pagination@0.6.0
  - @solidiom/popover@0.6.0
  - @solidiom/progress@0.6.0
  - @solidiom/questionnaire@0.6.0
  - @solidiom/radio-group@0.6.0
  - @solidiom/resizable-panels@0.6.0
  - @solidiom/scroll-area@0.6.0
  - @solidiom/segmented-control@0.6.0
  - @solidiom/select@0.6.0
  - @solidiom/separator@0.6.0
  - @solidiom/sheet@0.6.0
  - @solidiom/sidebar@0.6.0
  - @solidiom/skeleton@0.6.0
  - @solidiom/slider@0.6.0
  - @solidiom/spinner@0.6.0
  - @solidiom/stack@0.6.0
  - @solidiom/status-dot@0.6.0
  - @solidiom/switch@0.6.0
  - @solidiom/table@0.6.0
  - @solidiom/tabs@0.6.0
  - @solidiom/textarea@0.6.0
  - @solidiom/time-input@0.6.0
  - @solidiom/toast@0.6.0
  - @solidiom/toggle@0.6.0
  - @solidiom/toggle-group@0.6.0
  - @solidiom/tokenizer@0.6.0
  - @solidiom/toolbar@0.6.0
  - @solidiom/tooltip@0.6.0
  - @solidiom/tree@0.6.0
  - @solidiom/typography@0.6.0
  - @solidiom/virtual-list@0.6.0
  - @solidiom/visually-hidden@0.6.0

## 0.5.0

### Minor Changes

- [`7253b42`](https://github.com/solidiom/core/commit/7253b42359b80003b82d70ccb383193461c1b9f2) Thanks [@devx](https://github.com/devx)! - This is the workspace-wide 0.5.0 release.

### Patch Changes

- Updated dependencies [[`7253b42`](https://github.com/solidiom/core/commit/7253b42359b80003b82d70ccb383193461c1b9f2)]:
  - @solidiom/accordion@0.5.0
  - @solidiom/alert@0.5.0
  - @solidiom/alert-dialog@0.5.0
  - @solidiom/app-shell@0.5.0
  - @solidiom/aspect-ratio@0.5.0
  - @solidiom/attachment@0.5.0
  - @solidiom/avatar@0.5.0
  - @solidiom/avatar-group@0.5.0
  - @solidiom/badge@0.5.0
  - @solidiom/banner@0.5.0
  - @solidiom/breadcrumb@0.5.0
  - @solidiom/button@0.5.0
  - @solidiom/calendar@0.5.0
  - @solidiom/card@0.5.0
  - @solidiom/carousel@0.5.0
  - @solidiom/chart@0.5.0
  - @solidiom/chat-composer@0.5.0
  - @solidiom/chat-layout@0.5.0
  - @solidiom/chat-message@0.5.0
  - @solidiom/chat-message-metadata@0.5.0
  - @solidiom/chat-system-message@0.5.0
  - @solidiom/chat-tool-calls@0.5.0
  - @solidiom/checkbox@0.5.0
  - @solidiom/code-block@0.5.0
  - @solidiom/collapsible@0.5.0
  - @solidiom/combobox@0.5.0
  - @solidiom/command-palette@0.5.0
  - @solidiom/context-menu@0.5.0
  - @solidiom/data-table@0.5.0
  - @solidiom/date-picker@0.5.0
  - @solidiom/date-range-input@0.5.0
  - @solidiom/dialog@0.5.0
  - @solidiom/direction@0.5.0
  - @solidiom/drawer@0.5.0
  - @solidiom/empty-state@0.5.0
  - @solidiom/field@0.5.0
  - @solidiom/file-input@0.5.0
  - @solidiom/grid@0.5.0
  - @solidiom/hover-card@0.5.0
  - @solidiom/input@0.5.0
  - @solidiom/input-group@0.5.0
  - @solidiom/input-otp@0.5.0
  - @solidiom/kbd@0.5.0
  - @solidiom/label@0.5.0
  - @solidiom/lightbox@0.5.0
  - @solidiom/link@0.5.0
  - @solidiom/listbox@0.5.0
  - @solidiom/mega-menu@0.5.0
  - @solidiom/menu@0.5.0
  - @solidiom/menubar@0.5.0
  - @solidiom/message-scroller@0.5.0
  - @solidiom/meter@0.5.0
  - @solidiom/multi-selector@0.5.0
  - @solidiom/navigation-menu@0.5.0
  - @solidiom/number-input@0.5.0
  - @solidiom/pagination@0.5.0
  - @solidiom/popover@0.5.0
  - @solidiom/progress@0.5.0
  - @solidiom/questionnaire@0.5.0
  - @solidiom/radio-group@0.5.0
  - @solidiom/resizable-panels@0.5.0
  - @solidiom/scroll-area@0.5.0
  - @solidiom/segmented-control@0.5.0
  - @solidiom/select@0.5.0
  - @solidiom/separator@0.5.0
  - @solidiom/sheet@0.5.0
  - @solidiom/sidebar@0.5.0
  - @solidiom/skeleton@0.5.0
  - @solidiom/slider@0.5.0
  - @solidiom/spinner@0.5.0
  - @solidiom/stack@0.5.0
  - @solidiom/status-dot@0.5.0
  - @solidiom/switch@0.5.0
  - @solidiom/table@0.5.0
  - @solidiom/tabs@0.5.0
  - @solidiom/textarea@0.5.0
  - @solidiom/time-input@0.5.0
  - @solidiom/toast@0.5.0
  - @solidiom/toggle@0.5.0
  - @solidiom/toggle-group@0.5.0
  - @solidiom/tokenizer@0.5.0
  - @solidiom/toolbar@0.5.0
  - @solidiom/tooltip@0.5.0
  - @solidiom/tree@0.5.0
  - @solidiom/typography@0.5.0
  - @solidiom/virtual-list@0.5.0
  - @solidiom/visually-hidden@0.5.0

## 0.4.2

### Patch Changes

- [`04f0829`](https://github.com/solidiom/core/commit/04f0829e58575e7462dd236f0959f2246db604c0) - Bump the Solid 2 rolling prerelease window to `2.0.0-rc.7` (latest on npm, published 2026-09-09).

  - `solid-js` and `@solidjs/web` pinned to `2.0.0-rc.7` (was `2.0.0-rc.1`).
  - `babel-preset-solid` stays pinned to `2.0.0-rc.2` — the compiler version line lags the runtime.
  - `@solidjs/testing-library` bumped to `1.0.0-beta.3`.
  - `@solidjs/router` in the templates stays at `0.17.0-next.6`, the newest 0.x prerelease compatible with Solid 2; Router `2.0.0-next.23` removes the templates' `Router`, `Route`, and `A` APIs and requires a separate routing-architecture migration.

  The workspace dependency graph and Solid compatibility window were refreshed together and validated against the repository's build, typecheck, and test gates.

- Updated dependencies []:
  - @solidiom/accordion@0.4.2
  - @solidiom/alert@0.4.2
  - @solidiom/alert-dialog@0.4.2
  - @solidiom/app-shell@0.4.2
  - @solidiom/aspect-ratio@0.4.2
  - @solidiom/attachment@0.4.2
  - @solidiom/avatar@0.4.2
  - @solidiom/avatar-group@0.4.2
  - @solidiom/badge@0.4.2
  - @solidiom/banner@0.4.2
  - @solidiom/breadcrumb@0.4.2
  - @solidiom/button@0.4.2
  - @solidiom/calendar@0.4.2
  - @solidiom/card@0.4.2
  - @solidiom/carousel@0.4.2
  - @solidiom/chart@0.4.2
  - @solidiom/chat-composer@0.4.2
  - @solidiom/chat-layout@0.4.2
  - @solidiom/chat-message@0.4.2
  - @solidiom/chat-message-metadata@0.4.2
  - @solidiom/chat-system-message@0.4.2
  - @solidiom/chat-tool-calls@0.4.2
  - @solidiom/checkbox@0.4.2
  - @solidiom/code-block@0.4.2
  - @solidiom/collapsible@0.4.2
  - @solidiom/combobox@0.4.2
  - @solidiom/command-palette@0.4.2
  - @solidiom/context-menu@0.4.2
  - @solidiom/data-table@0.4.2
  - @solidiom/date-picker@0.4.2
  - @solidiom/date-range-input@0.4.2
  - @solidiom/dialog@0.4.2
  - @solidiom/direction@0.4.2
  - @solidiom/drawer@0.4.2
  - @solidiom/empty-state@0.4.2
  - @solidiom/field@0.4.2
  - @solidiom/file-input@0.4.2
  - @solidiom/grid@0.4.2
  - @solidiom/hover-card@0.4.2
  - @solidiom/input@0.4.2
  - @solidiom/input-group@0.4.2
  - @solidiom/input-otp@0.4.2
  - @solidiom/kbd@0.4.2
  - @solidiom/label@0.4.2
  - @solidiom/lightbox@0.4.2
  - @solidiom/link@0.4.2
  - @solidiom/listbox@0.4.2
  - @solidiom/mega-menu@0.4.2
  - @solidiom/menu@0.4.2
  - @solidiom/menubar@0.4.2
  - @solidiom/message-scroller@0.4.2
  - @solidiom/meter@0.4.2
  - @solidiom/multi-selector@0.4.2
  - @solidiom/navigation-menu@0.4.2
  - @solidiom/number-input@0.4.2
  - @solidiom/pagination@0.4.2
  - @solidiom/popover@0.4.2
  - @solidiom/progress@0.4.2
  - @solidiom/questionnaire@0.4.2
  - @solidiom/radio-group@0.4.2
  - @solidiom/resizable-panels@0.4.2
  - @solidiom/scroll-area@0.4.2
  - @solidiom/segmented-control@0.4.2
  - @solidiom/select@0.4.2
  - @solidiom/separator@0.4.2
  - @solidiom/sheet@0.4.2
  - @solidiom/sidebar@0.4.2
  - @solidiom/skeleton@0.4.2
  - @solidiom/slider@0.4.2
  - @solidiom/spinner@0.4.2
  - @solidiom/stack@0.4.2
  - @solidiom/status-dot@0.4.2
  - @solidiom/switch@0.4.2
  - @solidiom/table@0.4.2
  - @solidiom/tabs@0.4.2
  - @solidiom/time-input@0.4.2
  - @solidiom/toast@0.4.2
  - @solidiom/toggle@0.4.2
  - @solidiom/toggle-group@0.4.2
  - @solidiom/tokenizer@0.4.2
  - @solidiom/toolbar@0.4.2
  - @solidiom/tooltip@0.4.2
  - @solidiom/tree@0.4.2
  - @solidiom/typography@0.4.2
  - @solidiom/virtual-list@0.4.2
  - @solidiom/visually-hidden@0.4.2

## 0.4.1

### Patch Changes

- Correct the published Solid peer dependency ranges. All packages now declare `solid-js`, `@solidjs/web`, and `babel-preset-solid` via the shared pnpm catalog, locked to `>=2.0.0-rc.1 <3.0.0`.

  Previously some 0.4.0 packages advertised a `>=2.0.0-beta` peer range (or the catalog resolved to a beta) even though they were built and tested against the Solid 2 RC. Consumers now receive a peer range that matches the version these packages are actually built against.

- Updated dependencies []:
  - @solidiom/accordion@0.4.1
  - @solidiom/alert-dialog@0.4.1
  - @solidiom/alert@0.4.1
  - @solidiom/app-shell@0.4.1
  - @solidiom/aspect-ratio@0.4.1
  - @solidiom/attachment@0.4.1
  - @solidiom/avatar-group@0.4.1
  - @solidiom/avatar@0.4.1
  - @solidiom/badge@0.4.1
  - @solidiom/banner@0.4.1
  - @solidiom/breadcrumb@0.4.1
  - @solidiom/button@0.4.1
  - @solidiom/calendar@0.4.1
  - @solidiom/card@0.4.1
  - @solidiom/carousel@0.4.1
  - @solidiom/chart@0.4.1
  - @solidiom/chat-composer@0.4.1
  - @solidiom/chat-layout@0.4.1
  - @solidiom/chat-message-metadata@0.4.1
  - @solidiom/chat-message@0.4.1
  - @solidiom/chat-system-message@0.4.1
  - @solidiom/chat-tool-calls@0.4.1
  - @solidiom/checkbox@0.4.1
  - @solidiom/code-block@0.4.1
  - @solidiom/collapsible@0.4.1
  - @solidiom/combobox@0.4.1
  - @solidiom/command-palette@0.4.1
  - @solidiom/context-menu@0.4.1
  - @solidiom/data-table@0.4.1
  - @solidiom/date-picker@0.4.1
  - @solidiom/date-range-input@0.4.1
  - @solidiom/dialog@0.4.1
  - @solidiom/direction@0.4.1
  - @solidiom/drawer@0.4.1
  - @solidiom/empty-state@0.4.1
  - @solidiom/field@0.4.1
  - @solidiom/file-input@0.4.1
  - @solidiom/grid@0.4.1
  - @solidiom/hover-card@0.4.1
  - @solidiom/input-group@0.4.1
  - @solidiom/input-otp@0.4.1
  - @solidiom/input@0.4.1
  - @solidiom/kbd@0.4.1
  - @solidiom/label@0.4.1
  - @solidiom/lightbox@0.4.1
  - @solidiom/link@0.4.1
  - @solidiom/listbox@0.4.1
  - @solidiom/mega-menu@0.4.1
  - @solidiom/menu@0.4.1
  - @solidiom/menubar@0.4.1
  - @solidiom/message-scroller@0.4.1
  - @solidiom/meter@0.4.1
  - @solidiom/multi-selector@0.4.1
  - @solidiom/navigation-menu@0.4.1
  - @solidiom/number-input@0.4.1
  - @solidiom/pagination@0.4.1
  - @solidiom/popover@0.4.1
  - @solidiom/progress@0.4.1
  - @solidiom/questionnaire@0.4.1
  - @solidiom/radio-group@0.4.1
  - @solidiom/resizable-panels@0.4.1
  - @solidiom/scroll-area@0.4.1
  - @solidiom/segmented-control@0.4.1
  - @solidiom/select@0.4.1
  - @solidiom/separator@0.4.1
  - @solidiom/sheet@0.4.1
  - @solidiom/sidebar@0.4.1
  - @solidiom/skeleton@0.4.1
  - @solidiom/slider@0.4.1
  - @solidiom/spinner@0.4.1
  - @solidiom/stack@0.4.1
  - @solidiom/status-dot@0.4.1
  - @solidiom/switch@0.4.1
  - @solidiom/table@0.4.1
  - @solidiom/tabs@0.4.1
  - @solidiom/time-input@0.4.1
  - @solidiom/toast@0.4.1
  - @solidiom/toggle-group@0.4.1
  - @solidiom/toggle@0.4.1
  - @solidiom/tokenizer@0.4.1
  - @solidiom/toolbar@0.4.1
  - @solidiom/tooltip@0.4.1
  - @solidiom/tree@0.4.1
  - @solidiom/typography@0.4.1
  - @solidiom/virtual-list@0.4.1
  - @solidiom/visually-hidden@0.4.1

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
  - @solidiom/alert-dialog@0.4.0
  - @solidiom/app-shell@0.4.0
  - @solidiom/aspect-ratio@0.4.0
  - @solidiom/attachment@0.4.0
  - @solidiom/avatar@0.4.0
  - @solidiom/avatar-group@0.4.0
  - @solidiom/badge@0.4.0
  - @solidiom/banner@0.4.0
  - @solidiom/breadcrumb@0.4.0
  - @solidiom/button@0.4.0
  - @solidiom/calendar@0.4.0
  - @solidiom/card@0.4.0
  - @solidiom/carousel@0.4.0
  - @solidiom/chart@0.4.0
  - @solidiom/chat-composer@0.4.0
  - @solidiom/chat-layout@0.4.0
  - @solidiom/chat-message@0.4.0
  - @solidiom/chat-message-metadata@0.4.0
  - @solidiom/chat-system-message@0.4.0
  - @solidiom/chat-tool-calls@0.4.0
  - @solidiom/checkbox@0.4.0
  - @solidiom/code-block@0.4.0
  - @solidiom/collapsible@0.4.0
  - @solidiom/combobox@0.4.0
  - @solidiom/command-palette@0.4.0
  - @solidiom/context-menu@0.4.0
  - @solidiom/data-table@0.4.0
  - @solidiom/date-picker@0.4.0
  - @solidiom/date-range-input@0.4.0
  - @solidiom/dialog@0.4.0
  - @solidiom/direction@0.4.0
  - @solidiom/drawer@0.4.0
  - @solidiom/empty-state@0.4.0
  - @solidiom/field@0.4.0
  - @solidiom/file-input@0.4.0
  - @solidiom/grid@0.4.0
  - @solidiom/hover-card@0.4.0
  - @solidiom/input@0.4.0
  - @solidiom/input-group@0.4.0
  - @solidiom/input-otp@0.4.0
  - @solidiom/kbd@0.4.0
  - @solidiom/label@0.4.0
  - @solidiom/lightbox@0.4.0
  - @solidiom/link@0.4.0
  - @solidiom/listbox@0.4.0
  - @solidiom/mega-menu@0.4.0
  - @solidiom/menu@0.4.0
  - @solidiom/menubar@0.4.0
  - @solidiom/message-scroller@0.4.0
  - @solidiom/meter@0.4.0
  - @solidiom/multi-selector@0.4.0
  - @solidiom/navigation-menu@0.4.0
  - @solidiom/number-input@0.4.0
  - @solidiom/pagination@0.4.0
  - @solidiom/popover@0.4.0
  - @solidiom/progress@0.4.0
  - @solidiom/questionnaire@0.4.0
  - @solidiom/radio-group@0.4.0
  - @solidiom/resizable-panels@0.4.0
  - @solidiom/scroll-area@0.4.0
  - @solidiom/segmented-control@0.4.0
  - @solidiom/select@0.4.0
  - @solidiom/separator@0.4.0
  - @solidiom/sheet@0.4.0
  - @solidiom/sidebar@0.4.0
  - @solidiom/skeleton@0.4.0
  - @solidiom/slider@0.4.0
  - @solidiom/spinner@0.4.0
  - @solidiom/stack@0.4.0
  - @solidiom/status-dot@0.4.0
  - @solidiom/switch@0.4.0
  - @solidiom/table@0.4.0
  - @solidiom/tabs@0.4.0
  - @solidiom/time-input@0.4.0
  - @solidiom/toast@0.4.0
  - @solidiom/toggle@0.4.0
  - @solidiom/toggle-group@0.4.0
  - @solidiom/tokenizer@0.4.0
  - @solidiom/toolbar@0.4.0
  - @solidiom/tooltip@0.4.0
  - @solidiom/tree@0.4.0
  - @solidiom/typography@0.4.0
  - @solidiom/virtual-list@0.4.0
  - @solidiom/visually-hidden@0.4.0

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
  - @solidiom/alert-dialog@0.3.0
  - @solidiom/app-shell@0.3.0
  - @solidiom/aspect-ratio@0.3.0
  - @solidiom/attachment@0.3.0
  - @solidiom/avatar@0.3.0
  - @solidiom/avatar-group@0.3.0
  - @solidiom/badge@0.3.0
  - @solidiom/banner@0.3.0
  - @solidiom/breadcrumb@0.3.0
  - @solidiom/button@0.3.0
  - @solidiom/calendar@0.3.0
  - @solidiom/card@0.3.0
  - @solidiom/carousel@0.3.0
  - @solidiom/chart@0.3.0
  - @solidiom/chat-composer@0.3.0
  - @solidiom/chat-layout@0.3.0
  - @solidiom/chat-message@0.3.0
  - @solidiom/chat-message-metadata@0.3.0
  - @solidiom/chat-system-message@0.3.0
  - @solidiom/chat-tool-calls@0.3.0
  - @solidiom/checkbox@0.3.0
  - @solidiom/code-block@0.3.0
  - @solidiom/collapsible@0.3.0
  - @solidiom/combobox@0.3.0
  - @solidiom/command-palette@0.3.0
  - @solidiom/context-menu@0.3.0
  - @solidiom/data-table@0.3.0
  - @solidiom/date-picker@0.3.0
  - @solidiom/date-range-input@0.3.0
  - @solidiom/dialog@0.3.0
  - @solidiom/direction@0.3.0
  - @solidiom/drawer@0.3.0
  - @solidiom/empty-state@0.3.0
  - @solidiom/field@0.3.0
  - @solidiom/file-input@0.3.0
  - @solidiom/grid@0.3.0
  - @solidiom/hover-card@0.3.0
  - @solidiom/input@0.3.0
  - @solidiom/input-group@0.3.0
  - @solidiom/input-otp@0.3.0
  - @solidiom/kbd@0.3.0
  - @solidiom/label@0.3.0
  - @solidiom/lightbox@0.3.0
  - @solidiom/link@0.3.0
  - @solidiom/listbox@0.3.0
  - @solidiom/mega-menu@0.3.0
  - @solidiom/menu@0.3.0
  - @solidiom/menubar@0.3.0
  - @solidiom/message-scroller@0.3.0
  - @solidiom/meter@0.3.0
  - @solidiom/multi-selector@0.3.0
  - @solidiom/navigation-menu@0.3.0
  - @solidiom/number-input@0.3.0
  - @solidiom/pagination@0.3.0
  - @solidiom/popover@0.3.0
  - @solidiom/progress@0.3.0
  - @solidiom/questionnaire@0.3.0
  - @solidiom/radio-group@0.3.0
  - @solidiom/resizable-panels@0.3.0
  - @solidiom/scroll-area@0.3.0
  - @solidiom/segmented-control@0.3.0
  - @solidiom/select@0.3.0
  - @solidiom/separator@0.3.0
  - @solidiom/sheet@0.3.0
  - @solidiom/sidebar@0.3.0
  - @solidiom/skeleton@0.3.0
  - @solidiom/slider@0.3.0
  - @solidiom/spinner@0.3.0
  - @solidiom/stack@0.3.0
  - @solidiom/status-dot@0.3.0
  - @solidiom/switch@0.3.0
  - @solidiom/table@0.3.0
  - @solidiom/tabs@0.3.0
  - @solidiom/time-input@0.3.0
  - @solidiom/toast@0.3.0
  - @solidiom/toggle@0.3.0
  - @solidiom/toggle-group@0.3.0
  - @solidiom/tokenizer@0.3.0
  - @solidiom/toolbar@0.3.0
  - @solidiom/tooltip@0.3.0
  - @solidiom/tree@0.3.0
  - @solidiom/typography@0.3.0
  - @solidiom/virtual-list@0.3.0
  - @solidiom/visually-hidden@0.3.0

## 0.0.1

### Patch Changes

- Updated dependencies [[`71e20e7`](https://github.com/solidiom/core/commit/71e20e756dae0ac848c6820d4d2dabbacd510202), [`7ef2230`](https://github.com/solidiom/core/commit/7ef223094f1da9df93bd6e1ead7e3a21d8ed5d30), [`71e20e7`](https://github.com/solidiom/core/commit/71e20e756dae0ac848c6820d4d2dabbacd510202), [`0893352`](https://github.com/solidiom/core/commit/08933526925307bead1f90f23db7a4dceffc7c8e)]:
  - @solidiom/dialog@0.1.0
  - @solidiom/drawer@0.0.1
  - @solidiom/button@0.0.1
  - @solidiom/navigation-menu@0.0.1
  - @solidiom/accordion@0.0.1
  - @solidiom/alert@0.0.1
  - @solidiom/alert-dialog@0.0.1
  - @solidiom/avatar@0.0.1
  - @solidiom/badge@0.0.1
  - @solidiom/breadcrumb@0.0.1
  - @solidiom/calendar@0.1.0
  - @solidiom/card@0.0.1
  - @solidiom/carousel@0.1.0
  - @solidiom/checkbox@0.0.1
  - @solidiom/collapsible@0.0.1
  - @solidiom/combobox@0.0.1
  - @solidiom/command-palette@0.0.1
  - @solidiom/context-menu@0.0.1
  - @solidiom/data-table@0.0.1
  - @solidiom/date-picker@0.0.1
  - @solidiom/empty-state@0.0.1
  - @solidiom/field@0.0.1
  - @solidiom/hover-card@0.0.1
  - @solidiom/input@0.0.1
  - @solidiom/input-otp@0.0.1
  - @solidiom/kbd@0.0.1
  - @solidiom/label@0.0.1
  - @solidiom/listbox@0.0.1
  - @solidiom/menu@0.0.1
  - @solidiom/meter@0.0.1
  - @solidiom/pagination@0.0.1
  - @solidiom/popover@0.0.1
  - @solidiom/progress@0.0.1
  - @solidiom/radio-group@0.0.1
  - @solidiom/resizable-panels@0.0.1
  - @solidiom/scroll-area@0.0.1
  - @solidiom/select@0.1.0
  - @solidiom/separator@0.0.1
  - @solidiom/sheet@0.0.1
  - @solidiom/skeleton@0.0.1
  - @solidiom/slider@0.0.1
  - @solidiom/spinner@0.0.1
  - @solidiom/switch@0.0.1
  - @solidiom/tabs@0.0.1
  - @solidiom/toast@0.0.1
  - @solidiom/toggle@0.0.1
  - @solidiom/toggle-group@0.0.1
  - @solidiom/toolbar@0.0.1
  - @solidiom/tooltip@0.0.1
  - @solidiom/tree@0.0.1
  - @solidiom/virtual-list@0.0.1
  - @solidiom/visually-hidden@0.0.1
