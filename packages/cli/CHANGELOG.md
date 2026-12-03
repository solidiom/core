# @solidiom/cli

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

## 0.1.0

### Minor Changes

- [`e0d330e`](https://github.com/solidiom/core/commit/e0d330e847cb2ef5127239a47c77ddd117de6927) Thanks [@devx](https://github.com/devx)! - Add a `tanstack-start-solid` SSR template for `solidiom create` (CLI-007 PR2).

  The plan named SolidStart as the SSR template pending a compatibility spike against this workspace's `solid-js@2.0.0-beta.24` pin. That spike ran and failed: SolidStart's latest release candidate still nests its own private `solid-js@1.9.14` internally rather than using Solid 2, and a minimal build against it fails immediately (`@solidjs/start/config` does not export `defineConfig` at that release). Per the plan's own pre-agreed fallback, TanStack Start (Solid) was spiked instead and confirmed working: `@tanstack/solid-start@2.0.0-beta.29`'s peer dependencies explicitly target `solid-js: ">=2.0.0-0 <3.0.0"`, a real install against this workspace's exact pins resolves with only peer-dependency warnings (no hard failures, no nested Solid fork), and a minimal fixture builds successfully for both client and SSR targets.

  `templates/tanstack-start-solid/` ships under `templates/` as a real workspace project (same pattern as `vite-solid-router`), selectable via `solidiom create --template tanstack-start-solid`. It demonstrates server-side rendering with a root route, an index and about route, and the same Tailwind-styled `@solidiom/button` demo as the client-only template, for a comparable side-by-side.

  Every `@tanstack/*` dependency is exact-pinned rather than range-pinned. The plan's own security note about a May 2026 npm compromise affecting this package turned out to describe two separate incidents; the version pinned here postdates both by roughly two months and is not in either affected range, but exact-pinning and routing installs through the existing verification path (CLI-003) apply regardless.

  `src/create/materialize.ts` gained one fix needed to support this template: `routeTree.gen.ts` (TanStack Router's own generated route-registration file, rewritten on every `dev`/`build` and explicitly marked "will be overwritten") is now excluded from template copying, so a scaffolded project always gets its own freshly generated route tree instead of a stale one copied from the template's workspace checkout.

- [`d51c79d`](https://github.com/solidiom/core/commit/d51c79dd910d9558bee3cdf181932cfdd1c2902e) Thanks [@devx](https://github.com/devx)! - Add byte-level verified source installs, component/block/theme install destinations with conflict detection and rollback, and a `solidiom create` command with a template materialization engine (CLI-003, CLI-004, CLI-006, CLI-007 PR1).

  **Verified source installs (CLI-003, in-repo portion).** `solidiom add --mode source` now hashes the actual bytes of every file it is about to write against the registry manifest's `integrity.fileDigests` before writing anything. `verifyRegistry()` already recomputed `filesHash` from the manifest's own recorded digests, but never checked those digests against real file content — a tampered or corrupted source tree could still pass. The new `verifySourceIntegrity()` closes that gap. A failed verification now writes nothing; `--allow-unverified` proceeds anyway and records `provenance: "unverified"` on every affected lock entry, surfaced by `inspect provenance <primitive>` and a new `doctor` warning.

  `LockEntry` (`.solidiom/lock.json`) gains required fields: `manifestFilesHash`, `verifiedAt`, `provenance: "verified" | "unverified"`, and optional `signatureKeyId`. The lock format stays `version: 1` — there is no migration path and no dual reader for pre-existing lock files without these fields; regenerate local locks via a fresh install.

  **Not included:** CI signing-key provisioning, a signed `registry/index.json`, and a CI assertion against unverified lock entries remain blocked on OPS-002 and are not part of this change.

  **Component/block/theme install flow (CLI-004).** `ConfigSchema` gains `componentDir` (default `src/ui/components`), `blockDir` (default `src/ui/blocks`), `themeDir` (default `src/ui/themes`), and an optional `stylingProfile`. Source installs now write to the directory matching the plan's deliverable kind instead of always writing under `sourceDir`. Before any write, planned files are classified against the lockfile and on-disk state (`create` / `unchanged` / `modified-by-user` / `overwrite`); a file the user has edited since install blocks the install by default, with a rendered diff and a remediation hint. `add` gains `--force` (overwrite anyway) and `--diff` (show what would change without writing). A rollback journal wraps every write so any mid-install failure — forced or not — leaves the tree byte-identical to before the attempt. Theme installs are modeled per styling profile: CSS/Tailwind copy a stylesheet; UnoCSS has no consumer codemod yet, so that path returns clear manual-wiring instructions rather than editing a consumer's preset config.

  **`solidiom create` (CLI-006 skeleton + CLI-007 PR1 engine).** New `create <name> --template <name>` command: validates the destination (refuses path traversal out of `cwd`, the home directory, `/`, and the monorepo root; refuses a non-empty existing directory without `--force`), validates the project name against npm naming rules, supports `--yes` for fully non-interactive use (missing required flags fail explicitly rather than defaulting silently), and prompts via `@clack/prompts` for anything not supplied by flags. Ctrl-C and prompt cancellation both clean up only the directories this invocation created.

  Template materialization (`src/create/materialize.ts`) copies a template's files with `{{var}}` substitution against an explicit allowlist, rewrites `workspace:*` dependency specifiers to real versions when a monorepo is present (and degrades gracefully — leaving the specifier as-is with a warning — when it isn't), strips repo-local `tsconfig` references, and refuses to copy a template payload that contains a lockfile. `src/create/config-gen.ts` writes `.solidiom/config.json` so a freshly scaffolded project is immediately usable with `solidiom add`. Dependency installation, when requested, runs through the existing package-manager execution boundary (`execFile` with an argv array, never a shell string).

  A first template, `vite-solid-router` (client-only Vite + Solid Router), ships under `templates/` as a real workspace project with its own `typecheck`/`build` targets, per the "templates are real workspace projects" design decision. A SolidStart-based SSR template is planned separately and is not part of this change.

### Patch Changes

- [`bd4cc5f`](https://github.com/solidiom/core/commit/bd4cc5fdf748bcdd0b1c84f76171a775348cf463) Thanks [@devx](https://github.com/devx)! - `solidiom create` now emits dependency overrides into the generated project's `package.json`, so every package manager resolves a single version of the pinned Solid packages (CLI-008).

  Rewriting `catalog:` and `workspace:*` on a template's direct dependencies was only half of what a standalone project needs. Inside this monorepo, `pnpm-workspace.yaml`'s `overrides:` map is what actually guarantees one resolved `solid-js` across the whole tree. A materialized project has no workspace file, so nothing constrained its **transitive** graph: every package peer-depending on `solid-js`/`@solidjs/web` was free to pull its own range.

  Two consequences, both observed while building CLI-008's offline smoke matrix:

  - A duplicated Solid reactive runtime — two copies of the reactive graph in one app, which breaks silently rather than loudly.
  - Under npm, a resolver backtrack across the entire Solid 2 prerelease space. Installing the `tanstack-start-solid` template exceeded a five-minute timeout; with overrides emitted it completes in under four seconds.

  `materialize()` now fills in `overrides` (read by npm and bun), `resolutions` (yarn and bun), and `pnpm.overrides` (pnpm) from the same `overrides:` map it already consults for `catalog:` resolution. Each manager ignores the fields it does not recognize. Entries a template declares itself always win, so a template can still deliberately pin something different; only gaps are filled.

  Unchanged behavior worth noting: the source of truth is the monorepo's `pnpm-workspace.yaml`, the same limit that already applies to `workspace:*` rewriting. Running from a published CLI with no checkout present, there is no overrides map to read and none is emitted.
