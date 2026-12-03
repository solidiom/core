---
id: solid2-stable-transition-plan
title: "Solid 2 Stable Transition — Upgrade All Components to Solid 2.0.0+"
doc_type: plan
audience: Solidiom contributors and maintainers
tags: [plan, solid-2, migration]
lifecycle: active
maturity: ga
date: 2026-12-03
---

# Solid 2 Stable Transition — Upgrade All Components to Solid 2.0.0+

> **Execution**: Before starting implementation, complete the DeepPlan
> workflow by calling `finished_step` on the `present_plan` step, then
> call `start_workflow` with job_name=`solid2_stable_transition`,
> workflow_name=`main`.
>
> **Execution mode**: plan mode is read-only _for the agent_; the user may run
> the state-mutating commands below (transition script, installs, changesets,
> Version PR) directly. Do not silently substitute dry-runs for those steps:
> the plan's deliverable is correct tooling + a reviewable diff; the user runs
> the mutations.

## Objective

Move the Solidiom monorepo from the Solid 2 **prerelease** line (`2.0.0-rc.21`,
compiler `babel-preset-solid@2.0.0-rc.2`) to the Solid 2 **stable** line, end to
end (GA-plan Task 69, plus Task 79's router re-verification). Target = latest
stable, verified on npm 2026-12-01:

| Package                                       | Now                                            | Target      | Note                                                                                                                                                                                                                                                                                                                                                           |
| --------------------------------------------- | ---------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `solid-js`                                    | 2.0.0-rc.21                                    | **2.0.4**   | stable `latest`                                                                                                                                                                                                                                                                                                                                                |
| `@solidjs/web`                                | 2.0.0-rc.21                                    | **2.0.4**   | `@solidjs/web@2.0.4` hard-peers `solid-js ^2.0.4` — pin high together                                                                                                                                                                                                                                                                                          |
| `babel-preset-solid`                          | 2.0.0-rc.2                                     | **retired** | stable 2.x was never published (`latest`=1.9.19 = Solid 1 line); successor is `@solidjs/babel-plugin`                                                                                                                                                                                                                                                          |
| `@solidjs/vite-plugin`                        | — (via `vite-plugin-solid@3.0.0-next.27` shim) | **3.0.1**   | stable Solid 2 plugin; shim is a 2-line re-export of it                                                                                                                                                                                                                                                                                                        |
| `@solidjs/compiler` / `@solidjs/babel-plugin` | —                                              | **2.0.3**   | compiler line; `@solidjs/babel-plugin@2.0.4` does NOT exist (2.0.3 latest)                                                                                                                                                                                                                                                                                     |
| `@solidjs/router` (30 templates)              | 2.0.0-next.43                                  | **2.0.1**   | stable; peers `^2.0.0`; source already migrated (Task 79)                                                                                                                                                                                                                                                                                                      |
| `@solidjs/testing-library`                    | 1.0.0-rc.2                                     | stays       | no stable exists (`latest`=0.8.10 = Solid 1); dev-only. Published peer = `>=2.0.0-0` (registry), so 2.0.4 is satisfied. **Locked record lag:** `pnpm-lock.yaml:6381-6383` shows exact `2.0.0-rc.21` peers (stale published record); PR 2's lock regen refetches the manifest — one-copy checks below are the net; if the record lags again, re-submit upstream |

Zero component source changes: packages/apps are already Solid 2-native (0
`solid-js/web` imports, 0 `Context.Provider`, 0 `onMount`; JSX from
`@solidjs/web`). This is a version-line transition, not a rewrite.

## Decisions (resolved during planning — rationale preserved)

1. **Latest stable 2.0.4, not exact 2.0.0** (user). `@solidjs/web@2.0.4` peers
   `solid-js ^2.0.4`, so a low floor + high pin is a dead combination; the
   installed set moves as a unit.
2. **Compiler identity changes.** `babel-preset-solid@<stable>` doesn't exist →
   `scripts/solid2-stable-transition.mts` throws a registry 404 today (confirmed
   blocker). On the stable line the compiler is `@solidjs/babel-plugin` (matrix
   `compiler` field semantics change; a `compilerPackage` field records it).
   The plugin default `compiler: "native"` uses `@solidjs/compiler`; nothing in
   the repo asks for Babel → `@solidjs/babel-plugin` is **not installed** (watch
   it via `tools/key-libraries.json`; it is a pnpm-optional peer
   (`peerDependenciesMeta`) — leaving it unmet is a no-op, no rule needed).
3. **Pins stay exact** (catalog = overrides = root devDeps = `2.0.4`), matching
   `tools/structural-gate.ts` §13's literal three-site equality and
   `update-solid-window.mts`'s stable-transition branch. **Reject** the
   `>=2.0.4 <3.0.0` catalog-floor variant — it contradicts §13 and a comment in
   the transition script. (Corrected two design-agent errors en route: §13
   compares only `solid-js`/`@solidjs/web`; no gate fix needed.)
4. **Supported window: matrix `peerRange: "^2.0.0"` (documentary).**
   `@solidjs/web@2.0.0` exports `./performance-tracks` (verified; recipe-parity
   canary safe), so the low tier is real: window **2.0.0 / 2.0.2 / 2.0.4**; if
   a tier regresses, raise `low` to newest-known-good and record it (the old
   rc.18-floor pattern). **Caveat (verified: no consumer reads it):**
   `peerRange` is write-only metadata — no gate, script, or workflow consumes
   it; published peer text is whatever `catalog:` resolves to (the exact pin
   `2.0.4`, per Decision 3). It documents the _supported_ window; it enforces
   nothing. Either accept it as documentation or later add a gate resolving
   peers against it — the matrix assertion below checks the value, not a
   contract.
5. **The nightly-tier mechanism is broken today and gets fixed here (PR 1).**
   `scripts/set-solid-version.mjs` writes tier overrides into `package.json` →
   `pnpm.overrides`, but pnpm 10 gives `pnpm-workspace.yaml` precedence — probed
   and confirmed: a `pnpm-workspace.yaml` override silently wins and the
   `package.json` block never reaches the lockfile. The root manifest has no
   `pnpm` key today, so nightly tiers have been re-installing the _committed_
   versions, not the tier. The script must rewrite
   `pnpm-workspace.yaml` catalog+overrides (same block-scoped writes as
   `update-solid-window.mts`) instead. Until fixed, "tier parity" claims are
   false positives — hence this is a PR 1 step, not a verification detail.
6. **Changesets: `minor`** for every publishable package whose `catalog:` peer
   text changes + `@solidiom/astrojs-solid-next` (compiler dep rename +
   `vite` peer narrowing `^6||^7||^8 → ^8||^9`). `major` rejected: 0.x peers with
   `2.0.0-rc.18` were permissive enough that every stable `^2.0.0` consumer
   already validated the shipped artifact; this is a relaxation, not a removal.
   `tools/contract-version.ts` is unrelated (recipe contract) — do not bump.
7. **Two PRs, each independently green**: PR 1 = stable compiler line
   (independent of runtime version, lands on rc.21); PR 2 = runtime transition
   - router + changeset + docs. Any regression is attributable to one PR.

   Both PRs' state-mutating steps (installs, transition script, changesets)
   are **run by the user** — plan mode binds the agent, not the user.
   `solid2-stable-transition.mts` must therefore be correct _before_ the user
   runs it: the script fixes above land first, dry-run output is reviewed, and
   PR 2's step list assumes the corrected script (exact runtime pins, no
   compiler override write, dead `babel-preset-solid` entries retired).

## PR 1 — Stable compiler line (`vite-plugin-solid` → `@solidjs/vite-plugin@3.0.1`)

`vite-plugin-solid@3.0.0-next.27` is a 2-line shim whose dep resolves to
`@solidjs/vite-plugin@next.57` in today's lock — the stable package's option
surface is a superset of everything the repo uses (`include`, `exclude`, `ssr`,
`refresh: false`; default export is `solidPlugin`).

1. **Import-specifier swap** (`from "vite-plugin-solid"` →
   `from "@solidjs/vite-plugin"`, default import unchanged) in:
   `vitest.config.ts`, `vitest.browser.config.ts`, `vitest.a11y.config.ts`,
   `vitest.recipe-parity.config.ts`, `tools/build/vite.lib.config.ts`,
   `tools/test/vitest.browser.config.ts`, `tools/test/vitest.cross-browser.config.ts`,
   `tests/package-source-parity/vitest.config.ts`,
   `packages/probe-primitive/vite.config.ts`,
   `packages/textarea/vitest.config.ts`, `packages/textarea/vitest.ssr.config.ts`,
   `packages/astrojs-solid-next/src/index.ts`, 31× `templates/*/vite.config.ts`.
   **Mock/docstrings too** (else the residual-reference grep stays red):
   `packages/astrojs-solid-next/src/index.test.ts` `vi.mock("vite-plugin-solid")`
   - its test name (lines ~4-5, ~122), docstrings in
     `packages/astrojs-solid-next/src/index.ts` (~14, ~61) + `README.md`, comments
     in `tools/build/vite.lib.config.ts` (~9) and `packages/textarea/vitest.config.ts`
     (~7), and `packages/probe-primitive/{src,source}/index.tsx` (~3 — two copies
     of a hand-maintained file published under different export conditions; no
     gate covers drift here, edit both).
2. **Delete dead `extensions: [".tsx"]`** (×3: `vitest.config.ts`,
   `packages/textarea/vitest.config.ts`, `vitest.ssr.config.ts`) — stable
   transforms `.jsx/.tsx/.tsrx` unconditionally; the option now only registers
   custom extensions. Keep `refresh: false` (native `boolean | RefreshOptions`
   in stable).
3. **Manifests** — order matters: catalog entry first, then every `catalog:`
   reference. Not because `pnpm install` hard-fails when reversed (a `catalog:`
   ref is also satisfiable from an importer's own `catalog:` field, so it
   resolves — with a misleading lock); the hard failure is downstream, in
   `tools/smoke-create.ts:303`, which throws
   `Cannot resolve <field>.<name> from pnpm-workspace.yaml catalog` when a
   template's `catalog:` ref has no workspace entry (verified message):
   - `pnpm-workspace.yaml`: catalog + overrides gain `"@solidjs/vite-plugin":
"3.0.1"` AND **retire the `babel-preset-solid` keys from both `catalog:`
     and `overrides:`** (today's `2.0.0-rc.2` entries are a live override on a
     Solid 1-line package no importer declares — the exact stale-pin class the
     success criteria forbid; note `materialize.ts` propagates workspace
     `overrides:` into every `solidiom create` project, so dead entries ship).
     `peerDependencyRules.allowAny`: drop `babel-preset-solid` only — no entry
     needed for `@solidjs/babel-plugin` (pnpm-optional peer, unmet is fine;
     `allowAny` would be a no-op).
     **Do NOT touch the `solid-js`/`@solidjs/web` catalog+overrides entries
     here** — they stay `2.0.0-rc.21` until PR 2 step 1 collapses them to `2.0.4`
     (Decision 7's split: PR 1 = compiler line, PR 2 = runtime line). The
     consequence is stated, not discovered later: `packages/cli/src/create/
materialize.ts:300` resolves a `catalog:` ref as
     `overrides[name] ?? catalog[name]`, so a project created between the two PRs
     gets `"@solidjs/web": "2.0.0-rc.21"` — a prerelease pin inside generated
     output, which no manifest-level sweep can see (the sweep reads manifests, not
     materialized projects). This is a **transient by design** of the two-PR
     split, not a stale pin the success criteria forbid: those criteria are
     evaluated on the merged stable line, and the window between PR 1 and PR 2 is
     days, not releases. If PR 2 slips, do not merge PR 1 alone across a release
     boundary — that is what would ship it.
     **Rewrite the `catalog:` block's leading comment** (lines 11-12 verbatim:
     "Solid 2 line, tracked exactly: the workspace overrides below and these
     entries move together on every solid-js `2.0.0-rc` bump"). It sits inside
     `catalog:`, so the roller never rewrites it, and it is the most-likely-read
     explanation of what these pins mean — after PR 2 it would teach both the
     retired package name and the prerelease cadence in the very file whose pins
     the changeset promises now read `2.0.4`. State the stable cadence and name no
     compiler package.
   - Root `package.json` devDeps: `vite-plugin-solid` → `"@solidjs/vite-plugin":
"3.0.1"` (exact, matches the other pins).
   - `packages/textarea`, `packages/probe-primitive`,
     `tests/package-source-parity`: add `"@solidjs/vite-plugin": "catalog:"` to
     devDependencies (importers must declare it, not resolve via root).
   - `packages/astrojs-solid-next/package.json`: dependency
     `vite-plugin-solid: 3.0.0-next.27` → `"@solidjs/vite-plugin": "^3.0.1"`;
     peers **both narrowed**: `vite` `^6||^7||^8` → `^8||^9` AND `astro`
     `^5||^6||^7` → `^7`. **The vite peer is the hard constraint and it is
     registry-verifiable**: `@solidjs/vite-plugin@3.0.1` peers
     `vite: "^8.0.0 || ^9.0.0"` (measured), while `astro@5.18.2` depends on
     `vite: ^6.4.1` and `astro@6.4.8` on `vite: ^7.3.2` (measured) — neither can
     satisfy an `^8||^9` peer, so astro 5/6 are excluded by arithmetic, not by
     judgement; `astro@7.4.14` depends on `vite: ^8.4.0` and resolves cleanly. The
     old `^5||^6||^7` advertised installs that cannot resolve. README peer table +
     docstrings updated. Its
     `solid-js`/`@solidjs/web` rows must state **`2.0.4` exactly**, not a range
     — those two peers are `catalog:` in the manifest (verified:
     `package.json:43,45,49,51`), and the published peer text is what `catalog:`
     substitutes at pack time: the exact pin (Decision 3/4 — there is no catalog
     floor). `^2.0.0` there would be a promise the tarball does not make.
     `vite`/`astro` rows keep literal ranges (`^8||^9`, `^7`) because those peers
     are literal ranges in the manifest. Add `"README.md"` to this package's
     `files` (verified: `["dist","LICENSE"]` today) so the corrected table ships
     in the tarball instead of living only in the git tree. The exact-pin text is
     **confirmed empirically**, not inferred: the currently published
     `@solidiom/dialog@0.7.0` (a `catalog:`-peer package) shows
     `{"solid-js":"2.0.0-rc.21","@solidjs/web":"2.0.0-rc.21"}` on the registry —
     catalog substitution writes the exact pin into the shipped manifest. So
     after PR 2 every `@solidiom/*` peer reads `2.0.4`, and this README is the
     one place prose can drift from that. The verification `npm pack` +
     `node` peer spot-check (Verification §PR2) already asserts the same fact for
     dialog. Its plugin dep becomes `"@solidjs/vite-plugin": "^3.0.1"` — a literal
     range, not `catalog:` — **deliberately** (today it is the literal
     `"vite-plugin-solid": "3.0.0-next.27"`, verified at package.json:40): step 4 adds
     `@solidjs/vite-plugin` to `CATALOGED_DEPS`, whose gate fails any literal
     `catalog:` shipped in a published manifest. **The gate has no exclusion
     mechanism today** — `tools/catalog-gate.ts` is a plain
     `CATALOGED_DEPS × DEP_SECTIONS` sweep (lines 23 / 59-67) with no
     `exclude`/`skip`; the "`@solidjs/web` devDep precedent" does not exist
     (`@solidjs/web` is catalog-forced, which is why it passes today). Step 4
     must therefore **add** the mechanism to **both** gates that will see this
     dependency — `tools/catalog-gate.ts` and `structural-gate.ts` §12 (named in
     step 4 below). Shape: an `EXCLUSIONS` set keyed
     `"<pkg>:<section>:<dep>"` (e.g.
     `"astrojs-solid-next:dependencies:@solidjs/vite-plugin"`), consulted in the
     inner loop, registered with its reason (publishable library → ships a real
     range, not the workspace-only `catalog:` keyword). A package-wide bypass is
     wrong — that package's `solid-js`/`@solidjs/web` entries stay gated.
     **Peer satisfiability probe**: `npm pack` the tarball, install into a
     temp consumer on `astro@7 vite@8 solid-js @solidjs/web`, build one trivial
     island — proves the narrowed set is satisfiable **as shipped**, not just
     buildable from inside the workspace.
   - 31× `templates/*/package.json`: `"vite-plugin-solid": "3.0.0-next.27"` →
     `"@solidjs/vite-plugin": "catalog:"` (templates are private — `catalog:`
     never ships; substituted at pack time).
4. **Tool surfaces naming the dead compiler** (all together; PR 1 removes
   `babel-preset-solid` from catalog/overrides — the corrected
   `solid2-stable-transition.mts` must never re-add an override for a package
   nothing installs):
   - `tools/solid-matrix.json`: `"compiler": "2.0.3"` + new
     `"compilerPackage": "@solidjs/babel-plugin"`, description updated. Both
     `SolidMatrix` interfaces (`solid2-stable-transition.mts:45`,
     `update-solid-window.mts:27`) gain the optional `compilerPackage?` field
     in the same PR 1 step — the matrix is read as that typed shape, so an
     untyped new key would be a silent loss or a TS excess-property error
     (typecheck red).
   - `scripts/set-solid-version.mjs` (the **nightly tier applier**) — **four**
     mandated changes:
     (a) read `matrix.compilerPackage ?? "babel-preset-solid"` (land-safe before
     the transition);
     (b) keep `assertVersionExists` on the runtime pair **and** on
     `compilerPackage` — a _validation_, never a write;
     (c) **fix the write target**: tier overrides go into
     `pnpm-workspace.yaml` catalog+overrides (block-scoped writes as in
     `update-solid-window.mts`), not `package.json` → `pnpm.overrides` (pnpm 10:
     the workspace file wins, the root block is silently ignored — Decision 5);
     (d) **delete the compiler override write** — drop line 88
     (`pkg.pnpm.overrides[COMPILER_PACKAGE] = compilerVersion`) and the
     "(babel-preset-solid pin)" wording in the line-67 error text.
     Post-state: `COMPILER_PACKAGE` is read only by (a)/(b); tiers override
     **only** `solid-js`/`@solidjs/web`. Why (d) is mandatory, not commentary:
     the compiler is **not installed** on the stable line (Decision 2), so a hard
     override force-installs whatever `matrix.compiler` names; `materialize.ts`
     propagates workspace `overrides:` into every `solidiom create` project, so
     the dead entry ships to users — the same argument step 3 uses to retire
     `babel-preset-solid` from the yaml; and once step 3 removes the yaml key, a
     `package.json`-only compiler override is exactly the silently-ignored write
     Decision 5 exists to eliminate, leaving nightly on the wrong toolchain.
     Keep nightly.yml's `pnpm install --no-frozen-lockfile` step (required —
     tier changes make the committed lock stale; that is intended).
   - `scripts/solid2-stable-transition.mts`: retire `COMPILER_PACKAGE`
     override/catalog writes entirely — on the stable line the compiler is
     metadata-only (watch-list + matrix `compiler`/`compilerPackage`); the
     script stops writing any override for `@solidjs/babel-plugin` (an override
     for an uninstalled package is dead weight that `materialize.ts` would ship
     into every created project, and `set-solid-version.mjs`'s tier loop would
     later force a hard override on whatever version the matrix names).
     `--dry-run` bullets drop the compiler write; the compiler _resolution_
     check that 404s (`resolveNpm("babel-preset-solid", stable)`) is deleted —
     **this is the Task 69 fix**: nothing resolves or writes
     `babel-preset-solid@<stable>` anymore. Catalog + overrides write **exact
     runtime pins** (§13 three-site equality); header docs rewritten.
   - `scripts/update-solid-window.mts`: make it the **stable-window roller**.
     **Four** concrete edits (i)-(iv), each pinned to a line in the current file:
     (i) **the catalog write must stop being a range** — lines 139-144 pin
     `solid-js`/`@solidjs/web` in `catalog:` to
     `` `>=${newWindow.low} <3.0.0` `` unconditionally (not gated on
     `isPrerelease`), which would rewrite PR 2's exact `2.0.4` pins back into a
     range and break §13's three-site equality on the first roll. Write
     `newHigh` (exact) there instead, matching the `overrides:` write below and
     the root-devDeps write. `pin()` (124-133) rewrites values in place only —
     it never adds or removes keys — so the catalog block's new
     `"@solidjs/vite-plugin"` entry survives a roll untouched, and both runtime
     keys must be rewritten explicitly or one silently keeps the old value.
     (ii) **drop the compiler override** — lines 151-154 `pin(…,
"babel-preset-solid", matrix.compiler)`: the key is retired in PR 1 step 3,
     the compiler is not installed (Decision 2), and `pin()` rewrites an existing
     key whatever its name — so this call **resurrects the dead override on every
     roll** (measured: a roll against the real yaml rewrote
     `babel-preset-solid: "2.0.0-rc.2"` → `"2.0.3"`), and after retirement it
     aborts instead (`no "babel-preset-solid" entry in the expected block`, line
     129). Delete the call; refresh `matrix.compiler` from `compilerPackage@latest`
     as **metadata only**.
     (iii) `peerRange` stays `^<new window.low>` (the `isPrerelease` ternary at
     76-80 is already correct for stable windows — leave it).
     **(iv) also fix: the matrix writes before the yaml, so a failed roll leaves
     the repo inconsistent.** `tools/solid-matrix.json` is written at line 100;
     `pnpm-workspace.yaml` at 170 and root `package.json` at 182. Executed with
     the **real** `pnpm-workspace.yaml` (so `babel-preset-solid` is still present)
     and matrix `2.0.3/2.0.4/2.0.4` + `newHigh 2.0.5`, the run completed and
     produced, in one pass, every defect in this bullet:
     ```
     catalog:   solid-js: ">=2.0.4 <3.0.0"      ← (i)  range, breaks §13
                "@solidjs/web": ">=2.0.4 <3.0.0"
     overrides: solid-js: "2.0.5"  "@solidjs/web": "2.0.5"   ← half-migrated pair
                babel-preset-solid: "2.0.3"                  ← (ii) resurrected
     matrix:    window {2.0.4, 2.0.4, 2.0.5}, peerRange ^2.0.4
     ```
     So the roll silently destroys the exact-pin invariant it is supposed to
     maintain **and** re-adds the dead compiler override that PR 1 retires —
     `pin()` rewrites an existing key whatever its name, so (ii) bites twice: the
     resurrection above (pre-retirement) and the abort (post-retirement, on every
     later roll). Separate run with a key-free overrides block: matrix was
     rewritten to `window {2.0.4,2.0.4,2.0.5}`, `peerRange ^2.0.4` while yaml and
     `package.json` stayed untouched — a half-applied roll with no rollback.
     Order the writes so the matrix lands **last** (or write all three to a temp
     set then rename), and drop the `babel-preset-solid` `pin()` call entirely.
     Acceptance shape: with the transition's hand-written post-state
     `2.0.0/2.0.2/2.0.4` (Decision 4 — not a rolled window), a roll to `2.0.5`
     gives `2.0.2/2.0.4/2.0.5`, `peerRange ^2.0.2`, and all three files at
     exactly `2.0.5`.
     (The shift itself, lines 63-70, is correct: `oldWindow` is a spread copy and
     `low←mid, mid←high, high←newHigh` is right — with a saturated window
     `2.0.3/2.0.4/2.0.4` the duplicate low is the correct outcome, since
     `2.0.4` is the latest published release.)
     **Guard (i)-(iv) with the test, not prose** — case (b) of this PR's step 5,
     `tools/solid2-stable-transition.test.ts` (matrix `2.0.0/2.0.2/2.0.4` +
     `compilerPackage` + `newHigh 2.0.5` → catalog, overrides and root devDeps all
     exactly `2.0.5`; window `2.0.2/2.0.4/2.0.5`; `peerRange ^2.0.2`; neither a
     `>=…<3.0.0` string nor a `babel-preset-solid` key anywhere in the emitted
     yaml). The real-workspace run above fails it on (i)
     and (ii), so the guard is non-vacuous.
     **Testability precondition**: the script cannot be subprocess-tested as it
     stands — the registry validator (46-54) hits `registry.npmjs.org` and
     `process.exit(1)`s, and `main()` runs at module top level (193) with `ROOT`
     pinned to `import.meta.dirname/..`. The probe had to copy the file, patch
     `ROOT` to honour an env var and replace the validator with `{ ok: true }`.
     Step 4 therefore adds that seam (`const ROOT = process.env.SOLIDIOM_ROOT ??
join(import.meta.dirname!, "..")` + an injectable validator), or the roller
     case is a copy-and-patch test needing network. Do **not** wrap the fetch in
     `try/catch`: Decision 5 forbids letting an unreachable registry read as a
     verified version — the seam serves tests, not tolerance.
   - `tools/key-libraries.json` solid group → `solid-js`, `@solidjs/web`,
     `@solidjs/vite-plugin`, `@solidjs/compiler`, `@solidjs/babel-plugin`,
     `@solidjs/router`, `@solidjs/testing-library`; **`note` rewritten**
     ("Stable window — see tools/solid-matrix.json"; `check-library-updates.mts`
     prints it verbatim). The two compiler packages stay watch-list-only
     (resolved from npm `latest`, never from a manifest or override — an
     override would manufacture "pin drift" noise against the transitive
     `@solidjs/compiler` and ship dead entries via `materialize.ts`).
   - `scripts/check-library-updates.mts` (~806): the "shift the window" hint
     filter becomes the runtime pair only (`solid-js`, `@solidjs/web` — the
     roller moves the runtime window, not the compiler/plugin lines), and the
     emitted text says "Roll the stable window with
     `npx tsx scripts/update-solid-window.mts <version>`" (the current
     "beta window" wording, incl. line ~21's example, is stale on this line).
   - **Two** CATALOGED sets drop `babel-preset-solid` and gain
     `@solidjs/vite-plugin` (verified — and only these two enumerate Solid
     deps): `tools/catalog-gate.ts:23` `CATALOGED_DEPS`, and
     `tools/structural-gate.ts:161` `CATALOGED` in §12 — plus §12's success
     message text, which names the three deps verbatim. Zero manifests declare
     `babel-preset-solid`, so retiring it breaks nothing. **The astrojs
     exclusion is needed in BOTH surfaces**: astrojs declares the plugin under
     `dependencies`, and §12 sweeps `["dependencies","devDependencies",
"peerDependencies"]` (`SECTIONS`, line 162) over `packages/*/package.json`,
     so adding `@solidjs/vite-plugin` to `CATALOGED` with only a
     `catalog-gate.ts` exclusion leaves `gate:quick` red. Give §12 the same
     keyed exclusion, in the same edit. The sibling
     `template-`/`component-`/`primitive-`/`block-catalog-gate.ts` tools track
     registry coverage, not Solid deps — no change there, so template `catalog:`
     refs stay legal by construction. `@solidjs/router` stays **out** of both
     sets: no `packages/*`/`apps/*`/`tests/*` manifest has a router dep at all;
     the 30 templates do, and template `catalog:` refs can reach shipped
     payloads via the CLI's `catalog:`-leak defect (Out of scope), so literals
     must stay legal there; guarded by the new template-facing router check — §14's
     template sweep, whose executable asserts are **PR 2 step 9**.
   - `.github/dependabot.yml`: replace the `babel-preset-solid` ignore entry
     with the three `@solidjs/*` compiler names + `@solidjs/router` (Solid moves
     stay out of Dependabot's hands).
   - `tools/smoke-create.test.ts`: untouched — its `babel-preset-solid`/`rc.6`
     strings are deliberate `parseCatalog` parser fixtures (assert unquoted
     values + comments survive), independent of this rename.
   - Current-tense docs for the rename: plugin section of
     `docs/architecture/solid2-migration-notes.md` (~462-505 + its
     `from "vite-plugin-solid"` examples) and `docs/architecture/design.md`
     (~3092, 3094 — an architecture decision record, not history).
     `packages/astrojs-solid-next/PROVENANCE.md` is a **historical fork ledger**
     (verified: it records the _upstream import_ state —
     `vite-plugin-solid@^3.0.0-next.15` at import date, Solid 1→`^2.0.0-beta.21`
     peer migration, `Suspense`→`Loading`), not a live contract. It stays
     **append-only**: add one dated entry ("2026-12: plugin dep
     `vite-plugin-solid` → `@solidjs/vite-plugin@^3.0.1`; `vite` peer
     `^8||^9`; `astro` peer `^7`; `README.md` added to `files`") and leave
     entries 1-10 verbatim. Rewriting them would falsify the fork record.
     Historical evidence files (`docs/evidence/*`, `docs/0.7.0.md`) stay
     untouched — and for the same reason so do the **published changelog
     entries** (`apps/site/src/content/{en,es}/changelog/ga-1.md:121/125`,
     "Solid 2.0.0-beta.26 is the underlying dependency and is not GA"): a
     changelog states what was true at release, so rewriting it falsifies the
     record. Stale copies under `apps/site/dist/` need no action — build output,
     regenerated by PR 2's `pnpm --filter @solidiom/site build`.
   - Do **not** touch: `@tanstack/*` pins + `start-server-core` ceiling,
     `@solidjs/router` (PR 2), `tools/build/vite.lib.config.ts`'s dead
     `createViteLibConfig` (import swap only), the React-flavored
     `packages/*/dist` emit (pre-existing; consumers take the `solid` export
     condition — separate follow-up).
5. **New `tools/solid2-stable-transition.test.ts`** — the guard for every script
   change in this PR, in its own step so it has an owner (in `tools/`:
   `test:tools`'s vitest `include` covers `tools/**/*.test.ts`, NOT `scripts/`, so
   a `scripts/` placement is an inert guard). Cases:
   (a) transition script, stubbed registry fetch — stable `2.0.4` accepted;
   compiler resolved via `compilerPackage` and **never** `babel-preset-solid@stable`
   (the fatal 404 class — verified: today's `--dry-run` dies with exactly
   `solid2-stable-transition: babel-preset-solid@2.0.4 could not be resolved on npm
(HTTP 404)`); prerelease argument rejected; exact pins written at all three
   sites. Today's dry-run paths pass _with_ the bug present, so without this the
   fix is unguarded.
   (b) **roller** case for `scripts/update-solid-window.mts` per step 4's (i)-(iv):
   matrix `2.0.0/2.0.2/2.0.4` + `compilerPackage` + `newHigh 2.0.5` → catalog,
   overrides and root devDeps all exactly `2.0.5`; window `2.0.2/2.0.4/2.0.5`;
   `peerRange ^2.0.2`; no `>=…<3.0.0` string and no `babel-preset-solid` key in the
   emitted yaml. Measured against today's code the roller fails on (i) and (ii),
   so this case is non-vacuous.
   The `--dry-run` output shape is asserted in PR 2 step 1, not here — the script
   pushes three `MANUAL:` lines (168-174) through the same print loop (`:205`), so
   the bullet count belongs with the step that runs the dry run.
6. **Changeset**: `minor` for `@solidiom/astrojs-solid-next` (dep rename, `vite`
   peer narrowing, **and the `astro` peer narrowing `^5||^6||^7` → `^7`**), noted in
   README/CHANGELOG. `minor` stays right under Decision 6 even though narrowing an
   advertised peer is a range shrink: the package is 0.x, astro 5/6 could never
   install against the plugin's own `vite ^8||^9` requirement, and the README peer
   table is corrected in the same PR. Spell that out in the changeset body — astro
   consumers are the one audience seeing a shrink rather than a relaxation.
7. **Verify** (see Verification §PR1), then merge.

## PR 2 — Runtime transition to stable (Task 69 proper)

1. `npx tsx scripts/solid2-stable-transition.mts 2.0.4 --dry-run` → expect **six**
   printed bullets: the three write bullets (matrix, workspace yaml, root devDeps —
   the compiler write is gone) **plus the three `MANUAL:` lines the script pushes at
   168-174 and prints through the same loop** (`changes` is one array; the dry-run
   printer at `:205` does not filter it). Assert the six-line shape, not "3 bullets"
   — the latter is unreachable even when the script is correct. No 404; then the
   **user runs it for real**. Writes (by the
   PR 1-corrected script): matrix (window collapse to `2.0.4`/`2.0.4`/`2.0.4`
   — the script's collapse behavior is unchanged and **is correct**, since
   Decision 3 pins installed runtime = high and all three equal `2.0.4` right
   after the transition), `peerRange ^2.0.0`, compiler metadata
   `2.0.3`/`compilerPackage`), catalog + overrides
   → exact `2.0.4` for `solid-js`/`@solidjs/web` only (exact pins, not the old
   `>=low <3.0.0` floor — Decision 3, §13; **no `@solidjs/babel-plugin`
   override** — compiler is metadata-only, Decision 2), root devDeps 2.0.4,
   `pnpm install --no-frozen-lockfile` + committed `pnpm-lock.yaml`.
2. **Restore the real stable window** `2.0.0 / 2.0.2 / 2.0.4` — a JSON edit of
   `tools/solid-matrix.json` (strict JSON; the `"description"` field carries
   the prose). Land it **with** step 3's gate §14: §14 compares raw
   `window.high` against the pins, so it is green both at the collapsed
   `2.0.4/2.0.4/2.0.4` and at the restored window (`high` is `2.0.4` either
   way); only `low`/`mid` move, and those feed nightly tiers, not the pin.
   No lockfile effect: the installed copy stays the `overrides` pin; tiers
   apply only in the nightly job.
   **No roller derivation here — this window is seeded, by design.** The roller
   shifts `low←mid, mid←high, high←newHigh` (63-70), which the plan requires and
   **PR 1 step 5**'s case (b) tests for rolls _from an already-stable window_ (`2.0.0/2.0.2/
`2.0.4`+`2.0.5`→`2.0.2/2.0.4/2.0.5`). It **cannot** produce this triple from
the pre-transition state, and expecting it to is a category error: executed with
the committed matrix (`2.0.0-rc.18/2.0.0-rc.20/2.0.0-rc.21`) and `newHigh 2.0.4`(probe in`/tmp/roller2`, registry stubbed) it emits
`2.0.0-rc.20/2.0.0-rc.21/2.0.4`with`peerRange >=2.0.0-rc.20 <3.0.0`— prerelease
tiers carried into a stable window, because`newWindow.low`is still a prerelease
so the`isPrerelease`branch (76-80) fires. The transition crosses a prerelease→
stable **discontinuity**; no shift operator can reseed a window across it, so
Decision 4's committed values are written directly and`peerRange`is set to`^2.0.0`in the same edit (the roller would have derived`>=2.0.0-rc.20 <3.0.0`).
**What the roller IS the authority for, from here on:** every subsequent stable
roll. Verified with the seeded matrix (`2.0.0/2.0.2/2.0.4`, probe in
`/tmp/roller2`): `update-solid-window.mts 2.0.5`emits`2.0.2/2.0.4/2.0.5`with`peerRange ^2.0.2`— the matrix half of step 4's fixes
works, while the **same run still rewrites the catalog to`">=2.0.2 <3.0.0"`** (defect (i), untouched in this probe). So assert the matrix
triple + `peerRange`as the seed's continuation check, and rely on **PR 1 step 5**'s
case-(b) test — not a dry run against the real workspace — for the yaml: a dry
run is print-only, so its yaml claim is unverifiable from stdout and would prove
nothing. If the matrix triple or`peerRange` comes out wrong, the roller fix is
   incomplete and that is a blocker in this PR, not a follow-up.
3. `tools/structural-gate.ts`: add §14 (next free section in **that
   file** — `release-gate.ts` §14 is unrelated), using the file's existing
   `check(name, ok, msg)` accumulator (a failed `check` records a failure;
   the final `summarize("Structural Gate")` is what exits non-zero — every
   section works this way, §13 included):
   (a) raw `matrix.window.high` == `overrides["solid-js"]` == catalog == root
   devDeps, **exact string equality**, no range normalization — that is what
   makes step 2's hand-seed vs. roller-derived values a real gate;
   (b) **no live npm call here.** `structural-gate.ts`/`gate-helpers.ts` are
   network-free today (verified: no `fetch`/`https` anywhere in either file).
   §14 belongs in the fast pre-merge gate (`gate:quick`, wired at
   `ci-required.yml:145`, `ci-packages.yml:426`, `release.yml:236` — all with
   normal registry access; the offline Verdaccio legs at
   `ci-packages.yml:303-353` do **not** invoke it), and a merge gate should not
   gain a network dependency in any case: air-gapped local checkouts and
   registry hiccups would read as drift, and `check()` has no third state to
   classify an infrastructure failure with (a skipped check and a passing check
   are the same record, so "skip on network error" silently un-gates the drift).
   §14(b) therefore validates **offline**: (i) `matrix.compilerPackage` ∈
   {`@solidjs/babel-plugin`, `babel-preset-solid`} with
   `compilerPackage === "@solidjs/babel-plugin"` on the stable line (a
   `babel-preset-solid` value under a stable window is the 404 class), and (ii)
   `matrix.compiler` is a concrete non-prerelease version string, since the
   watch-list hint tells a human to install `compilerPackage@compiler`.
   Live resolution stays where it already belongs —
   `set-solid-version.mjs::assertVersionExists` (nightly tier job) and the
   transition script's registry verification — both of which run with network.
   Matrix⇄yaml drift is still a gate via (a).
   Plus a **router drift check** over `templates/*/package.json`: every
   `@solidjs/router` dep equals `2.0.1`, read from **workspace `overrides:`** —
   **not from a new `catalog:` key.** The templates keep the **literal** (that IS
   the expected state), because a template is an install payload that the user
   materializes **outside** this workspace: `materialize.ts` resolves `catalog:`
   refs against the workspace file, and the CLI's `catalog:`-leak defect (Out of
   scope) is a _publish_-path defect, so this is a distinct reason from PR 1 step
   4's CATALOGED-sets rationale. **Why `overrides:` and not a catalog entry:**
   a `catalog:`-only entry is worse than useless here — `materialize.ts:300`
   resolves `overrides[k] ?? catalog[k]` and propagates only `overrides`, so a
   catalog-only router key never reaches a generated project. Pnpm also honours a
   top-level `overrides` entry even for an importer whose manifest writes a **literal**
   specifier. Measured in `pnpm-lock.yaml`: that pair has **254** importer
   `specifier:` lines (129 `solid-js` + 125 `@solidjs/web` — quote keys as the lock
   writes them when re-measuring: `solid-js:` is bare, `'@solidjs/web':` quoted, so a
   quoted probe for both under-counts to 125/0) and **every one** reads
   `2.0.0-rc.21`; the 30 router lines likewise all read `2.0.0-next.43`. 128
   declaring manifests write `catalog:` and 30 write the router literal, yet every
   resolved specifier equals the workspace `overrides:` value — no importer pins
   from its own `pnpm.overrides` (no manifest in the tree carries one). The gate
   therefore reuses §13's `pinOf("overrides:", …)` helper (no second literal in the
   gate) and compares against the version
   extracted from each manifest, exactly as the manual check below does.
   **Read `overrides:`, never `catalog:`** — the alternation in the sweep below
   would otherwise key on a block the transition never writes for the router.
   **Assert the matched-manifest count is 30, not merely that the versions
   agree** — measured: 31 templates exist and exactly 30 declare the router
   (`templates/tanstack-start-solid/package.json` declares none), so "all matched
   versions equal `2.0.1`" is vacuously true for a template that _lost_ the dep,
   and a `sort -u` over the extracted versions prints `2.0.1` for the empty set
   too. The count is what makes "drift" also mean "router vanished silently".
   **This gate and step 4's router edits land in the same commit** — landed
   alone the check fails on the 30 `2.0.0-next.43` literals, which would leave
   the branch red between the two steps.
4. **Router** (Task 79 close-out): 30 templates `"@solidjs/router":
"2.0.0-next.43"` → `"2.0.1"` (**literal, not `catalog:`** — templates are the
   CLI's install payloads; the literal is required, see step 3's rationale) and an
   **`overrides:`-only** entry `"@solidjs/router": "2.0.1"` — **no `catalog:` key**:
   `catalog:` is what §12 and `CATALOGED_DEPS` police (adding the router there would
   demand router `catalog:` refs and forbid the template literals this step just
   wrote), and `materialize.ts` propagates `overrides` only. That overrides entry is
   the single source §14's router check reads.
   Source needs no edits — actual usage across the 64 import sites is
   `createRouter` (30), `defineRoutes` (30), `useLocation` (31), `useParams` (1),
   `useLinkState` (1) + one `RouteSectionProps` type import; verify all six
   exist in `@solidjs/router@2.0.1`'s type exports at execution time (the
   template builds + `smoke:create` are the behavioral net).
   Router peer `filesystem-routing >=0.4.0` is **optional** (verified on the
   registry — it sits in `peerDependenciesMeta`; with pnpm's default
   `autoInstallPeers` optional peers are not installed) — do not declare it;
   note it in the migration notes.
   **Order matters**: all step-4 manifest edits — the 30 template router specs
   AND the `overrides:` entry — land first, then a single
   `pnpm install --no-frozen-lockfile` + commit the regenerated
   `pnpm-lock.yaml`. Installing between the two leaves the workspace `overrides:`
   block and the 30 importer `specifier:` sections mutually stale, and the later
   `--frozen-lockfile`
   confirmation then fails. That confirmation check is a **confirmation**,
   never a regenerator.
5. `tools/scaffold-primitive.ts:96` scaffold peer
   `">=2.0.0-beta"` → `"catalog:"` (generated scaffolds must never mint
   prerelease peers again). **Guard the generated text**, not just the file:
   `generatePackageJson` (line 71) is module-private and unexported, so the
   guard is a `structural-gate.ts` §14 check —
   `!fileContains("tools/scaffold-primitive.ts", '">=2.0.0-beta"')`. Neither
   the manifest prerelease sweep (`find … -name package.json`) — it matches
   dependency keys, never a `.ts` string literal — nor
   `solid2-stable-transition.test.ts` (covers the transition script, not
   scaffolding) can see this class, and a regression only surfaces when someone
   scaffolds a primitive — so the static check is the whole net. (Verified: line
   96 is `"@solidjs/web": ">=2.0.0-beta"` while line 97 already reads
   `"solid-js": "catalog:"` — the two peers disagree today, which is exactly the
   drift this check forbids.)
6. **One changeset**: `minor` bump listing all publishable `@solidiom/*` whose
   **peer/dep text** reads `catalog:` (~93 — `.changeset/config.json` `ignore`
   excludes bench/eslint-plugin/adapter-kit/release-tools/test-doubles);
   devDep-only `catalog:` additions (e.g. textarea's new plugin devDep) change
   no published manifest and earn no bump. + `@solidiom/astrojs-solid-next` if
   not already bumped in PR 1. Body: peers now resolve to `2.0.4` (from
   `2.0.0-rc.x`); runtime + compiler + plugin + router on stable.
7. **Docs** — enumerate the prerelease statements that become false, not just
   the obvious table:
   - `docs/architecture/solid2-migration-notes.md`: the pinned-versions table
     (~155-163: `solid-js`/`@solidjs/web` `2.0.0-rc.21`,
     `babel-preset-solid 2.0.0-rc.2`, `vite-plugin-solid 3.0.0-next.27`,
     `@solidjs/signals` transitive row) → stable set; the following
     rolling-window paragraph (currently `rc.18/rc.20/rc.21` and
     "compiler pins `babel-preset-solid`… tier overrides must never rewrite it")
     → window `2.0.0/2.0.2/2.0.4`, compiler metadata-only, and the **"peer floor
     therefore sits at `>=2.0.0-rc.18 <3.0.0`"** sentence → the stable
     equivalent; the rc.9-runtime-break paragraph stays (historical), with the
     `setConsoleFooter`/`performance-tracks` constraint restated as still
     applying at the stable `low` tier (re-verify on the low tier in CI; the
     constraint was proven on prereleases only); the **"`@solidjs/signals`
     package version tracks the `solid-js` version on the RC line"** note
     (~169) — unlike the rc.9 paragraph this asserts a **current invariant**, so
     it becomes false rather than staying historical: restate as "on the stable
     line `@solidjs/signals` resolves to a stable `2.0.x` through `solid-js`'s
     own dependency — never pin or override it; the transitive row in the table
     above is a _reported_ version, not a pin". Keep the trailing
     `@solidjs/signals@0.11.x` API-surface sentence (unaffected); the plugin
     section (~462-505) was rewritten in PR 1.
   - `docs/plans/ga-plan.md`: Task 69 `[~]→[x]`, Task 79 `[ ]→[x]`, their
     "blocked on Solid 2 GA upstream" status text → done, and the
     **Phase 4 Acceptance Criteria line "All packages on stable solid-js (no
     beta/next prerelease)"** annotated with the two documented exceptions
     (`@solidjs/testing-library` dev-only — no stable upstream; `@tanstack/*` —
     no stable upstream, ceiling probe green). Without the annotation the
     criterion reads as unmet forever.
   - `docs/plans/consolidated-plan.md` status line; `README.md` stale
     `2.0.0-rc.7` badges → `2.0.4`; `docs/operations/ci-pipeline.md`
     compat-coverage wording.
   - **Normative docs that teach prerelease minting**:
     `docs/guides/adding-an-integration.md` — **three** sites, not two: the peer
     guidance `">=2.0.0-beta.32 <3.0.0"` (:68, restated verbatim at :97) → stable;
     the devDep example `"^2.0.0-rc.0"` (:71) → stable; **and the `astro` example
     at :95** — `"astro": "^5.0.0 || ^6.0.0 || ^7.0.0"` → `"^7"`, matching this PR's
     `astrojs-solid-next` peer narrowing (the guide is normative; leaving it keeps
     teaching a range that cannot satisfy `@solidjs/vite-plugin`'s `vite ^8||^9`
     peer). Plus `docs/guides/adding-a-primitive.md` (:38 "targets Solid 2 beta
     exclusively", :101 scaffold example `">=2.0.0-beta"`, and its
     `"solid-js": "catalog:"` example at :102 — correct as-is, keep).
   - **Public-facing prose**: `docs/guides/limitations.md:23-29` + site mirrors
     `apps/site/src/content/{en,es}/articles/limitations.md` ("built on
     2.0.0-beta.26, not yet GA" — false after this transition).
8. **Offline smoke fixture** — `tools/offline-fixture/run-offline-test.sh`
   seeds per-manager `overrides`/`resolutions` blocks pinning
   `solid-js`/`@solidjs/web` `2.0.0-beta.24`. `grep -c "2.0.0-beta"` is the
   authoritative count: **17 today**, of which 16 are pin sites (~lines 443-580)
   and 1 is a historical comment at line 221 explaining the original resolution
   bug — retarget the 16 pins, leave the comment (it documents why the pinning
   exists). Retarget each pin to plain `2.0.4` (or read from root devDeps), then
   re-warm the Verdaccio snapshot with
   `pnpm run smoke:create:prep` before `pnpm run smoke:create` (gitignored
   snapshot; a cache miss 404s by design).
9. **Router drift check** — four asserts, not one:
   `c=$(grep -rl '"@solidjs/router":' templates --include=package.json | wc -l)`
   `[ "$c" = 30 ] || echo "DRIFT: $c templates declare the router, expected 30"`
   and `grep -rh '"@solidjs/router":' templates --include=package.json
| sed 's/.*: *"//;s/".*//' | sort -u` → exactly `2.0.1`. The count is
   load-bearing: 31 templates exist, 30 declare the router
   (`templates/tanstack-start-solid` declares none), so the version check alone
   passes vacuously if a template drops the dep. A stale `next.43` or stray
   `catalog:` is drift; sed extracts the version from each matched line. **A third
   grep confirms the workspace source**: `grep -n '"@solidjs/router"'
pnpm-workspace.yaml` shows the key under `overrides:` and **absent from
   `catalog:`** — the `overrides`-only rule of step 4, which no template-side check
   can see (grep the whole file, not just `catalog:`: a key under the wrong block is
   exactly the drift this asserts against).
10. **Verify** (Verification §PR2 incl. `gate:full`), merge. Version PR (Actions
    → `version.yml`) then `release.yml` publishes — the pipeline's normal path;
    do not hand-version.

## Verification

PR 1 (each green before merge):

```bash
# Step 3 rewrote 31 template importers' specifiers, so the lock must be
# regenerated AND committed before anything runs a frozen install — otherwise
# every later `--frozen-lockfile` check fails on ERR_PNPM_OUTDATED_LOCKFILE.
pnpm install --no-frozen-lockfile
pnpm install --frozen-lockfile      # confirms the committed lock is sound
pnpm ls -r --depth 0 @solidjs/vite-plugin && pnpm why @solidjs/compiler   # sanity only
# "one copy each" is NOT checkable through `pnpm ls`/`pnpm why`: they list
# importers' direct deps, which a duplicate resolution also satisfies. The lock
# legitimately carries several *resolutions* of one version (peer-suffixed
# variants, e.g. two `@solidjs/vite-plugin@3.0.0-next.57` entries today at
# 6385/12023). So assert **one distinct VERSION per package** in the lock:
for p in solid-js '@solidjs/web' '@solidjs/compiler' '@solidjs/vite-plugin'; do
  n=$(grep -oE "(^|[ '\"(])${p}@[0-9][0-9A-Za-z.-]*" pnpm-lock.yaml \
       | grep -oE "[0-9][0-9A-Za-z.-]*$" | sort -u | wc -l)
  [ "$n" = 1 ] || { echo "MULTI-VERSION: $p has $n versions in the lock"; exit 1; }
done
# (verified today: all four report exactly 1 — `3.0.0-next.57`, rc.21 ×3 — so the
# loop discriminates before/after instead of passing vacuously)
# `@solidjs/compiler` is TRANSITIVE (via @solidjs/vite-plugin), never a root
# dependency, and pnpm does not hoist: a bare `import('@solidjs/compiler')` from
# the repo root throws ERR_MODULE_NOT_FOUND (measured today; `pnpm exec node`
# does not change it). Resolve it through the hidden hoisted store instead:
node -e "console.log(typeof require(require.resolve('@solidjs/compiler',{paths:['node_modules/.pnpm/node_modules']})).transformAsync)"  # "function" — native binding present; verified green today
grep -rn 'from "vite-plugin-solid"\|"vite-plugin-solid":\|"vite-plugin-solid",' \
  --include=*.ts --include=*.tsx --include=*.mts --include=*.mjs --include=*.json \
  --exclude-dir=node_modules --exclude-dir=.nx --exclude-dir=dist --exclude=CHANGELOG.md \
  --exclude=pnpm-lock.yaml . || echo CLEAN
  # (lock excluded: generated artifact, regenerated mid-verification)
# (specifier, dep-key, AND bare array-element forms — tools/key-libraries.json
#  holds the name as `"vite-plugin-solid",`; `vite-plugin-solidiom` substring
#  collisions in tools/acceptance-criteria.ts / tools/release-gate.ts are NOT
#  violations; docstrings/mocks rewritten in step 1, PROVENANCE only appended
#  to (a .md ledger — the grep's include list never matches .md, so its
#  historical `vite-plugin-solid` mention is out of scope by design)
npx tsx scripts/solid2-stable-transition.mts 2.0.4 --dry-run   # exits 0 (today: throws)
# Tier-parity probe — **green only after PR 1 step 4(c)**, and **the tree must be
# restored before any assert can abort it**. `set-solid-version.mjs` writes
# `package.json` → `pnpm.overrides` today (ignored by pnpm 10 — Decision 5); after
# (c) it writes `pnpm-workspace.yaml`, so `node scripts/set-solid-version.mjs low`
# leaves a real `2.0.0-rc.18` override in the working tree. The first assert below
# ends in `exit 1` — and it FIRES today (measured: 0 hits for rc.18 vs 2 for rc.21
# in the workspace file), so if the restore came afterwards the rest of this block
# (`--frozen-lockfile`, `gate:quick`, the residual greps) would run against a tree
# carrying a stale tier override. So the yaml is restored immediately after the applier
# runs — the probe can fail without polluting anything, like PR 2's per-iteration
# restore. A red probe against the un-fixed script is Decision 5 itself, not a
# regression.
node scripts/set-solid-version.mjs low
git checkout pnpm-workspace.yaml   # restore before asserting (lock stays tiered)
# Key form matters: the applier rewrites the value of whichever key already exists
# (same optional-quote / no-requote discipline as `pin()` in
# update-solid-window.mts:124-133), and the committed file is mixed — `solid-js:`
# is **unquoted** in both catalog (:12) and overrides (:17), while `"@solidjs/web":`
# is **quoted** in both (:13, :18 — a leading `@` forces quoting). So the pattern
# must be quote-optional, and BOTH members of the runtime
# pair must be asserted: a tier that moves only one must fail.
for p in solid-js '@solidjs/web'; do
  grep -qE "^\s*\"?${p}\"?: \"2\.0\.0-rc\.18\"" pnpm-workspace.yaml \
    || { echo "TIER FAIL: $p did not move in pnpm-workspace.yaml"; exit 1; }
done
# (Decision 5's point: a package.json→pnpm.overrides write is silently ignored by
# pnpm 10, so the workspace file is the first thing to assert on. The install runs
# with the tier still applied — that is what proves the lock follows the tier. The
# yaml restore above therefore cannot invalidate the lock assert: `pnpm-lock.yaml`
# is generated content and is restored only after it.)
pnpm install --lockfile-only
# …and both members reached the lock — same invariant as PR 2's nightly loop.
# `@solidjs/web` is the one that matters most here (Decision 1: it hard-peers
# `solid-js ^2.0.4`), and a tier that strands it at the committed high version
# while moving `solid-js` is exactly the incomplete-pair case a single-key grep
# would pass. (2.0.0-rc.18 = today's committed low tier; committed high is
# rc.21, so grepping for a bare "2.0.0-rc" is green even when the tier never
# applied.)
for p in solid-js '@solidjs/web'; do
  grep -q "${p}@2.0.0-rc.18" pnpm-lock.yaml \
    || { echo "TIER FAIL: lock did not resolve ${p}@2.0.0-rc.18"; exit 1; }
done
git checkout pnpm-lock.yaml    # the yaml was already restored above; the lock was not
pnpm format:check && pnpm lint && pnpm typecheck
pnpm build && pnpm test && pnpm test:tools
pnpm test:browser && pnpm run test:recipe-parity && pnpm run test:a11y
pnpm --filter @solidiom/site build && grep -rc "data-scope" apps/site/dist  # islands rendered, not empty
pnpm --filter '@solidiom/template-*' build
# astrojs shipped-peer probe: npm pack packages/astrojs-solid-next → temp
# consumer: pnpm add <tarball> astro@7 vite@8 solid-js @solidjs/web →
# astro build a trivial island (proves narrowed peers satisfiable as shipped)
pnpm run smoke:create:prep && pnpm run smoke:create   # consumer path in PR 1:
# created projects resolve @solidjs/vite-plugin / @solidjs/compiler from the
# re-warmed fixture registry, install, and build — a resolve miss is a PR 1
# blocker, not a nightly surprise (catches fixture gaps pnpm ls cannot see)
pnpm run deps:catalog-gate && pnpm run gate:quick && pnpm run deps:check
```

PR 2 adds (PR 1's residual-reference grep re-runs green here too — the lock is
now excluded from it):

```bash
node -e "const m=require('./tools/solid-matrix.json');const a=(k,v)=>{if(String(k.split('.').reduce((o,kk)=>o[kk],m))!==v)throw new Error(k+' wrong')};a('peerRange','^2.0.0');a('compiler','2.0.3');a('window.low','2.0.0');a('window.mid','2.0.2');a('window.high','2.0.4');console.log('matrix OK')"
pnpm install --frozen-lockfile                      # committed lock is installable
node -p "require('./node_modules/solid-js/package.json').version"  # 2.0.4 (and @solidjs/web)
# Runtime-pair uniqueness: PR 1's distinct-lock-version loop is the check; the
# installed tree corroborates it (measured today: `node_modules/.pnpm` holds
# exactly one `solid-js@2*` and one `@solidjs+web@2*` directory each):
find node_modules/.pnpm -maxdepth 1 \( -name 'solid-js@2*' -o -name '@solidjs+web@2*' \) | wc -l   # 2
grep -nE "solid-js@2\.0\.0-rc|@solidjs/web@2\.0\.0-rc" pnpm-lock.yaml || echo "lock clean"
# (scoped: @solidjs/testing-library@1.0.0-rc.2 is an intentional pin and stays)
# The retired compiler needs its OWN assertion — the `@2\.0\.0-rc` suffix above
# never matches it: the override is recorded unprefixed at pnpm-lock.yaml:10 as
# `babel-preset-solid: 2.0.0-rc.2`, and `grep -cE 'babel-preset-solid@2\.0\.0-rc'`
# is 0 TODAY (measured), so a suffix-scoped check passes whether or not the key
# was retired. Assert absence of the key instead, in all three sources:
# Absence assert over the three sources, in the self-aborting shape (a bare
# `[ -f … ] || continue` loop reports per-file but its status is the last command
# *executed*, so the verdict depends on whether package.json exists and any trailing
# `echo` masks it; `grep` with several files prints the offending filename itself):
grep -q "babel-preset-solid" pnpm-workspace.yaml pnpm-lock.yaml package.json 2>/dev/null \
  && { echo "RETIREMENT INCOMPLETE (file named above)"; exit 1; } \
  || echo "compiler retired"
# Same convention as the `catalog:` leak assert below, so a runner that pastes this
# block as a script and inspects `$?` gets the real verdict.
# Verified both directions (probe in /tmp/f4): today → "RETIREMENT INCOMPLETE",
# exit 1; with the key deleted from all three → "compiler retired", exit 0, under
# plain **and** `set -e` execution (the `||` completes the list, so `set -e` never
# trips on the grep miss).
# (Measured today: pnpm-workspace.yaml has 3 hits — catalog:14, overrides:19,
#  peerDependencyRules.allowAny:85 — and pnpm-lock.yaml:10. All four are in scope
#  for PR 1 step 3 / PR 2 step 1, so this assert FIRES pre-transition and is
#  meaningful rather than vacuous. `allowAny` is the easy miss: it is not a pin,
#  so no other grep in this plan looks at that block, and catalog-gate's sweep
#  reads only dependencies/devDependencies/peerDependencies/optionalDependencies.)
# **Exactly three files are in scope for the retirement assert — do not widen it.**
# **Exactly three sites legitimately keep the retired name**, and this is the whole
# whitelist — any other occurrence after PR 1 is a missed retirement:
#   1. `tools/smoke-create.test.ts` — 2 hits, deliberate `parseCatalog` fixtures
#      (assert unquoted values + comments survive); kept by PR 1 step 4.
#   2. `tools/structural-gate.ts` — §14(b)'s compiler whitelist
#      `∈ {@solidjs/babel-plugin, babel-preset-solid}`, mandated by **PR 2 step 3's
#      §14(b)** (line ~492; PR 1 step 3, the manifests step, has no lettered items):
#      a `babel-preset-solid` value under a stable window must still be caught as the
#      registry-404 class, so the name has to remain in the gate's own vocabulary.
#   3. `scripts/set-solid-version.mjs` — the `?? "babel-preset-solid"` fallback,
#      retained DELIBERATELY: matrix `compilerPackage` is optional, so dropping the
#      fallback in the same PR that removes the prerelease line would break a manual
#      tier run landed before the matrix gains the key.
find . -name package.json -not -path "*/node_modules/*" \
  | xargs grep -HE '"(solid-js|@solidjs/(web|vite-plugin|router|testing-library)|vite-plugin-solid)"[[:space:]]*:[[:space:]]*"[^"]*(rc|next|beta)[^"]*"' \
  | grep -v '"@solidjs/testing-library": "\^1\.0\.0-rc\.2"'; echo "sweep done"
# (run AFTER step 8's fixture retarget — run-offline-test.sh's embedded
#  2.0.0-beta.24 pins are prerelease Solid references too)
# **Why `find`, not `fd`**: `fd` is not on PATH in every execution context here
# (measured: `fd: command not found` in this session's shell), and its walk
# honours `.gitignore`, so its results depend on ignore rules rather than on the
# tree. `find` is deterministic. The driver was **not** the cause of the
# `tanstack-start-solid` miss below — measured 2×2 (old/new alternation ×
# fd/find): the old alternation gives 31 matches / 30 templates / 0 tanstack on
# **both** drivers, the new one 33 / 31 / 1 on both. The alternation is the whole
# fix (`find . -name package.json -not -path "*/node_modules/*"` enumerates 146
# manifests, 31 of them templates; only `.opencode/package.json` is gitignored,
# and no step targets it).
# `vite-plugin-solid` stays in the alternation *because* PR 1 renames the dep: a
# leftover `"vite-plugin-solid": "3.0.0-next.27"` is invisible to any check keyed
# on `@solidjs/vite-plugin`, and would ship as a dead Solid-1-line devDep inside a
# materialized template. `templates/tanstack-start-solid/package.json:25` is that
# case — old plugin name, runtime pair on `catalog:`, so nothing else reads it. It is
# **covered by PR 1 step 3**: the `31×` template bullet there matches every
# `templates/*/package.json` by glob (31 templates exist; 31 declare the plugin, so
# the count IS the completion assert), which includes this one — 30 of them declare
# the router, a different key and a different count, which is why the router sweep
# below asserts 30 while the plugin rename covers 31.
# **Two shape bugs fixed here.** (1) `grep -l` + `grep -v <path>` is replaced by
# line-level `grep -H`: the exempted survivor is a *line* inside `./package.json`
# (devDep `"@solidjs/testing-library": "^1.0.0-rc.2"`) and no manifest **path**
# contains "testing-library", so path filtering could never drop it — and the key
# had to enter the alternation (`…|testing-library`) for the line to be matchable
# and excludable at all. (2) The pattern's terminator was wrong:
# `"[^"]*(rc|next|beta)"` demands the prerelease tag be the **last** characters
# before the closing quote, so it matches **0 lines** on every real manifest
# (measured — `": "2.0.0-rc.21",` ends in digits); `…(rc|next|beta)[^"]*"` matches
# 66. A vacuous check is worse than none, so both were verified against the live
# tree: 66 lines today, 65 after removing the testing-library exemption.
# **The exemption must name the exact spec string**, not the bare key: a plain
# `grep -v testing-library` discards *every* `@solidjs/testing-library` prerelease
# line in *every* manifest, so a stray or bumped prerelease on that key would be
# erased rather than reported. Narrowed and widened forms measure identically today
# (66 → 65) because `package.json:107` is the only such declaration in the tree, so
# narrowing is free and keeps the check armed.
# **Post-transition expected output: zero lines**, then `sweep done` — the exemption
# exists only for the pre/post window while that pin is still prerelease.
# **Zero before PR 1/PR 2 land is a red flag, not success**: the alternation or the
# terminator stopped matching (the terminator bug above made exactly this happen,
# scoring 0 on a tree with 66 real hits), so re-check the pattern before believing
# an early CLEAN.
pnpm typecheck && pnpm build && pnpm test && pnpm test:browser && pnpm test:tools
pnpm --filter '@solidiom/template-*' build
pnpm run smoke:create:prep && pnpm run smoke:create   # re-warmed snapshot, then
# router+vite-solid-router & tanstack templates × 4 managers, offline
pnpm run gate:quick && pnpm run gate:full && pnpm run gate:acceptance
for t in low mid high; do
  v=$(node -p "require('./tools/solid-matrix.json').window['$t']")
  node scripts/set-solid-version.mjs "$t"
  for p in solid-js '@solidjs/web'; do        # quote-optional, both members
    grep -qE "^\s*\"?${p}\"?: \"${v}\"" pnpm-workspace.yaml \
      || { echo "TIER FAIL ($t): $p did not move to $v in pnpm-workspace.yaml"; exit 1; }
  done
  pnpm install --lockfile-only
  for p in solid-js '@solidjs/web'; do        # and both reach the lock
    grep -q "${p}@${v}" pnpm-lock.yaml \
      || { echo "TIER FAIL ($t): lock did not resolve ${p}@${v}"; exit 1; }
  done
  git checkout pnpm-workspace.yaml pnpm-lock.yaml
done
# nightly-tier parity — REAL after Decision 5's fix. Four asserts per tier: both
# members of the runtime pair moved in pnpm-workspace.yaml (Decision 5's whole
# point — a package.json-only write is silently ignored, which a lock check
# alone can't distinguish from a stale lock) AND both reached the lock. The old
# `grep -m1 "solid-js:"` always passed and proved nothing. Each tier restores
# the two files inside the loop, so a failure cannot leak a mutated workspace
# into the following commands.
# **Peer satisfiability at each tier is pre-checked, not hoped for**: the loop pins
# both members to the same `v`, and `@solidjs/web@2.0.0` peers `solid-js ^2.0.0`
# while `@solidjs/web@2.0.2` peers `^2.0.2` (measured) — each equals its own
# version, so `solid-js = @solidjs/web = v` always satisfies the peer and no tier
# in `2.0.0 / 2.0.2 / 2.0.4` can fail for that reason. The loop is therefore three
# independent checks (the `low` tier is the load-bearing one, since Decision 4's
# whole claim is that the floor is real), not a coin flip on the window.
# post-Version-PR (in that PR's checkout): packed peer shape. `npm pack --json`
# carries NO manifest fields (verified: entries are only bundled, entryCount,
# filename, files, id, integrity, name, shasum, size, unpackedSize, version), so
# jq on its output cannot see peers — read the manifest out of the tarball
# itself. `npm pack` writes the tarball into the CWD, so `cd` must not be
# nested inside `$( )`; capture the filename, then extract from the repo root:
T=$(cd packages/dialog && npm pack --silent)
tar -xOf "packages/dialog/$T" package/package.json \
  | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const p=JSON.parse(s).peerDependencies;const want={"@solidjs/web":"2.0.4","solid-js":"2.0.4"};if(JSON.stringify(p)!==JSON.stringify(want))throw new Error("unexpected peers: "+JSON.stringify(p));if(Object.values(p).some(v=>v.includes("catalog:")))throw new Error("catalog: LEAKED into the published manifest");console.log("peers OK",JSON.stringify(p))})'
# (machine check AND human read-out in one line, using `node` — declared in
#  devDependencies and already used five times in this block. Do NOT use `jq`
#  here: like `fd` it is neither a devDependency nor mise-managed on this
#  workspace's toolchain (measured: no fd-find binary anywhere on PATH or in
#  mise; jq resolves here only by accident of the host image), so a command this
#  plan calls a gate must not depend on it.)
# expected: peers exactly {"@solidjs/web":"2.0.4","solid-js":"2.0.4"} — `catalog:`
# substituted to the exact pin (Decision 3/4).
# (measured pre-transition: the peers read `"catalog:"` literally and this
# assert FIRES — so it distinguishes before/after instead of passing vacuously.
# `rm packages/dialog/$T` afterwards; the tarball is a build artifact.)
```

Success = every command above green; **one distinct lock version each** for
`solid-js`, `@solidjs/web`, `@solidjs/vite-plugin`, `@solidjs/compiler` (the
`grep -oE` loop in §PR1, not `pnpm why` — see the "sanity only" note there); zero
prerelease **Solid runtime/compiler/plugin/router** pins except the documented
intentional ones (`@solidjs/testing-library` dev-only, no stable exists;
`@tanstack/*` no stable upstream, ceiling probe green); site build emits real
island markup; 31 templates build; `gate:quick` + `gate:full` +
`gate:acceptance` green (PR 2 adds gate §14, so `gate:quick` is part of the
net, not only the full suite); the tier-parity loop asserts the lock moves to
2.0.0 / 2.0.2 / 2.0.4 per tier, for both runtime members and both surfaces.

## Files to be modified (existing)

`pnpm-workspace.yaml`, `package.json`, `pnpm-lock.yaml` (regenerated in both
PRs — importer specifiers change), `tools/solid-matrix.json`,
`scripts/solid2-stable-transition.mts`, `scripts/update-solid-window.mts`,
`scripts/set-solid-version.mjs`, `scripts/check-library-updates.mts`,
`tools/key-libraries.json`, `tools/catalog-gate.ts`, `tools/structural-gate.ts`,
`tools/scaffold-primitive.ts`,
`.github/dependabot.yml`, `vitest.config.ts`, `vitest.browser.config.ts`,
`vitest.a11y.config.ts`, `vitest.recipe-parity.config.ts`,
`tools/build/vite.lib.config.ts`, `tools/test/vitest.browser.config.ts`,
`tools/test/vitest.cross-browser.config.ts`,
`tests/package-source-parity/vitest.config.ts`,
`packages/probe-primitive/vite.config.ts` + `package.json` +
`{src,source}/index.tsx`,
`packages/textarea/vitest.config.ts` + `vitest.ssr.config.ts` + `package.json`,
`packages/astrojs-solid-next/{package.json,README.md,src/index.ts,src/index.test.ts}`,
`templates/*/{package.json,vite.config.ts}` (31), `tools/offline-fixture/run-offline-test.sh`,
`README.md`, `docs/architecture/solid2-migration-notes.md`,
`docs/plans/ga-plan.md`, `docs/plans/consolidated-plan.md`,
`docs/operations/ci-pipeline.md` (if compat-coverage wording exists),
`docs/guides/adding-an-integration.md`, `docs/guides/limitations.md`,
`apps/site/src/content/en/articles/limitations.md`,
`apps/site/src/content/es/articles/limitations.md`.
New: `.changeset/*.md`, `tools/solid2-stable-transition.test.ts`.
Also modified: `docs/architecture/design.md`, `docs/guides/adding-a-primitive.md`,
`packages/astrojs-solid-next/PROVENANCE.md`,
`packages/probe-primitive/{src,source}/index.tsx`.

## Out of scope

- `@solidjs/testing-library` stable (none exists; stays `^1.0.0-rc.2`).
- `@tanstack/solid-start`/`solid-router` `2.0.0-rc.10` + `start-server-core`
  ceiling (no stable upstream; `tools/tanstack-start-compat.mts` stays authority).
- React-flavored `packages/*/dist` tsup emit (pre-existing; consumers use the
  `solid` condition). Fix = route JSX packages through the Solid compiler —
  separate proposal.
- `astrojs-solid-next` package rename (its `-next` suffix is now a lie) and
  `docs/contracts/public-package-classification.md` reclassification.
- Nightly `solid-tier` dimension removal (tiers are real 2.0.x now — keep).
- Tasks 70–78 (v1 gate, external AT audit, RC soak, v1 publish, compile-time
  defaults, sunset, maintenance policy, v2).
- The `catalog:`-leak publish defect (documented in `tools/smoke-create.ts`);
  closed for the peer path by verification, not re-architected.
- `@solidjs/signals` / `@solidjs/store`: transitive-only, never declared in a
  manifest. PR 2's residual prerelease sweep enumerates the four Solid keys that
  are declared today (`solid-js`, `@solidjs/web`, `@solidjs/vite-plugin`,
  `@solidjs/router`) and does not predict future ones — a new Solid dep entering
  the catalog is gated by §12 (`structural-gate.ts` `CATALOGED`, which lists the
  keys explicitly and whose error text enumerates them) plus
  `CATALOGED_DEPS` in `catalog-gate.ts`, both of which must be edited in the same
  PR as the catalog entry to keep `gate:quick` green. Discovery over the current
  tree vs. authoritative gate: that division of labor is intentional, not a hole.
- New stable-plugin surfaces (`start`, `serverFunctions`, `env`, `observe`,
  `diagnostics`, `performanceTracks`, devtools) — adoption is a product decision.
