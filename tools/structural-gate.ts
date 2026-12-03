/**
 * Structural gate — fast pre-merge acceptance gate (gate:quick).
 *
 * Verifies durable, version-agnostic structural invariants that must hold on
 * every change: runtime kernel behavior, core primitive/adapter behavior,
 * ESLint boundary enforcement, CLI behavior, registry/dual-emission shape,
 * browser-harness configuration, and CI/release wiring.
 *
 * This gate is intentionally light and contains no timeline-specific checks
 * (e.g. "solid-js must be a beta prerelease"). Those were one-time migration
 * guards, not ongoing quality gates. The full durable suite lives in
 * tools/release-gate.ts (gate:full).
 *
 * Run via: pnpm run gate:quick
 * Or:      pnpm exec tsx tools/structural-gate.ts
 */

import {
  check,
  summarize,
  run,
  runTests,
  runTypecheck,
  runBuild,
  fileExists,
  fileContains,
  readJSON,
} from "./gate-helpers"
import { globSync, readFileSync } from "node:fs"
// Shared sweep + keyed exclusion set: §12 and deps:catalog-gate must never
// disagree about the same declaration.
import { CATALOG_EXCLUSIONS, findCatalogViolations } from "./catalog-gate"

console.log("Structural Gate (gate:quick)\n")

// ─── 1. Runtime kernel behavior ─────────────────────────────────────────
console.log("§1 Runtime kernel behavior:")
check(
  "runtime tests pass (≥100)",
  runTests("@solidiom/runtime", 100),
  "Runtime must have ≥100 passing tests covering state, events, DOM, collection, overlay, presence, form, i18n",
)
check("runtime typechecks", runTypecheck("@solidiom/runtime"))

// ─── 2. Core primitive behavior ─────────────────────────────────────────
console.log("\n§2 Core primitives:")
check(
  "dialog tests pass (≥6)",
  runTests("@solidiom/dialog", 6),
  "Dialog must test state, dismiss, layer stack, focus, modal isolation",
)
check("dialog builds", runBuild("@solidiom/dialog"))
check("dialog has source/ emission", fileExists("packages/dialog/source/index.tsx"))
check(
  "select tests pass (≥4)",
  runTests("@solidiom/select", 4),
  "Select must test collection, roving focus, typeahead, hidden input, state",
)
check("select builds", runBuild("@solidiom/select"))

// ─── 3. Adapter conformance ─────────────────────────────────────────────
console.log("\n§3 Adapter behavior:")
check(
  "positioning-floating-ui tests pass (≥6)",
  runTests("@solidiom/adapter-positioning-floating-ui", 6),
)
check("positioning-minimal tests pass (≥8)", runTests("@solidiom/adapter-positioning-minimal", 8))
check(
  "adapter-positioning-floating-ui has capability.ts",
  fileExists("packages/adapter-positioning-floating-ui/src/capability.ts"),
)
check(
  "adapter-positioning-minimal has capability.ts",
  fileExists("packages/adapter-positioning-minimal/src/capability.ts"),
)
check(
  "test-doubles tests pass (≥30)",
  runTests("@solidiom/test-doubles", 30),
  "Test doubles must cover positioning, virtualization, date-math, carousel-physics",
)

// ─── 4. ESLint boundary enforcement ─────────────────────────────────────
console.log("\n§4 ESLint rules proven by tests:")
check(
  "eslint-plugin-solidiom tests pass (≥15)",
  runTests("@solidiom/eslint-plugin-solidiom", 15),
  "ESLint rules must have test coverage for boundary, adapter-jsx, engine-import violations",
)

// ─── 5. CLI behavior ────────────────────────────────────────────────────
console.log("\n§5 CLI commands tested:")
check("CLI tests pass (≥8)", runTests("@solidiom/cli", 8), "CLI must test init and plan commands")
check("CLI typechecks", runTypecheck("@solidiom/cli"))

// ─── 6. Bench harness ───────────────────────────────────────────────────
console.log("\n§6 Bench harness:")
check(
  "bench tests pass (≥6)",
  runTests("@solidiom/bench", 6),
  "Bench must test report generation and throughput harness",
)
check("bench baselines exist", fileExists("packages/bench/baselines/initial.json"))

// ─── 7. Registry catalog ────────────────────────────────────────────────
console.log("\n§7 Registry:")
const registry = readJSON<{ primitives?: unknown[]; adapters?: unknown[] }>("registry/index.json")
check("registry/index.json exists with content", registry !== null)
check("registry has primitives (≥2)", (registry?.primitives?.length ?? 0) >= 2)
check("registry has adapters (≥2)", (registry?.adapters?.length ?? 0) >= 2)

// ─── 8. Dual emission shape ─────────────────────────────────────────────
console.log("\n§8 Package/source dual emission:")
check("dialog dist/index.js exists after build", fileExists("packages/dialog/dist/index.js"))
check("dialog source/index.tsx exists", fileExists("packages/dialog/source/index.tsx"))
check(
  "dialog dist does not include test declarations",
  !fileExists("packages/dialog/dist/dialog.test.d.ts"),
  "dist/ must not contain test declarations",
)

// ─── 9. Behavioral package/source parity ────────────────────────────────
console.log("\n§9 Package/source parity:")
check(
  "parity tests pass (≥37)",
  runTests("@solidiom/tests-package-source-parity", 37),
  "Parity suite must verify export surface and type consistency for dialog, select, calendar, carousel, and the three recipe packages",
)

// ─── 10. Browser harness configuration ──────────────────────────────────
console.log("\n§10 Browser harness:")
check(
  "vitest.browser.config.ts uses Playwright factory",
  fileContains("vitest.browser.config.ts", "@vitest/browser-playwright"),
  "Browser config must import playwright from @vitest/browser-playwright (v4 API)",
)
check(
  "vitest.browser.config.ts has chromium instance",
  fileContains("vitest.browser.config.ts", "chromium"),
)
check(
  "cross-browser config uses Playwright factory",
  fileContains("tools/test/vitest.cross-browser.config.ts", "@vitest/browser-playwright"),
)

// ─── 11. CI and Changesets wiring ───────────────────────────────────────
console.log("\n§11 CI and Changesets:")
check("CI packages workflow exists", fileExists(".github/workflows/ci-packages.yml"))
check("release workflow exists", fileExists(".github/workflows/release.yml"))
check("changeset config exists", fileExists(".changeset/config.json"))
check(
  "CI runs gate:quick",
  fileContains(".github/workflows/ci-packages.yml", "gate:quick"),
  "CI must run the quick gate",
)
check("CI has browser test job", fileContains(".github/workflows/ci-packages.yml", "test-browser"))
check(
  "Nightly has solid compat matrix",
  fileContains(".github/workflows/nightly.yml", "solid-compat"),
  "Nightly workflow must run the Solid compatibility matrix",
)

// ─── 12. Solid dependency catalog (single source of truth) ───────────────
console.log("\n§12 Solid dependency catalog:")
{
  // Same set, same manifests, same keyed exclusion as deps:catalog-gate — the
  // sweep is shared so the two surfaces cannot disagree about one declaration.
  const offenders = findCatalogViolations(globSync("packages/*/package.json").sort()).map(
    (v) => `${v.file} ${v.section}.${v.name}="${v.value}"`,
  )
  const excluded = Object.keys(CATALOG_EXCLUSIONS)
  check(
    "all Solid deps use the shared catalog",
    offenders.length === 0,
    offenders.length
      ? `Bypasses catalog: ${offenders.join("; ")}${
          excluded.length ? ` (excluded by key: ${excluded.join(", ")})` : ""
        }`
      : `Every package references catalog: for solid-js/@solidjs/web/@solidjs/vite-plugin${
          excluded.length ? ` (registered exclusions: ${excluded.length})` : ""
        }`,
  )
}

// ─── 13. Solid pin synchronization (catalog ⇄ overrides ⇄ root) ─────────
// The catalog pins the Solid runtime exactly (not a range), so a bump that
// moves one of the three declaration sites without the others silently
// splits the workspace across two runtime copies. update-solid-window.mts
// writes all three together; this check catches hand-edits that skip it.
console.log("\n§13 Solid pin synchronization:")
{
  const workspace = readFileSync("pnpm-workspace.yaml", "utf8")
  const pinOf = (block: string, pkg: string): string | undefined => {
    const start = workspace.indexOf(`\n${block}\n`)
    if (start === -1) return undefined
    const bodyStart = start + block.length + 2
    const rest = workspace.slice(bodyStart)
    const endRel = rest.search(/^\S.*$/m)
    const body = rest.slice(0, endRel === -1 ? rest.length : endRel)
    const escaped = pkg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    return body.match(new RegExp(`^\\s*"?${escaped}"?:\\s*"([^"]+)"`, "m"))?.[1]
  }
  const root = readJSON<{ devDependencies: Record<string, string> }>("package.json")
  const sites: Record<string, Record<string, string | undefined>> = {}
  for (const pkg of ["solid-js", "@solidjs/web"]) {
    sites[pkg] = {
      catalog: pinOf("catalog:", pkg),
      overrides: pinOf("overrides:", pkg),
      "package.json": root?.devDependencies?.[pkg],
    }
  }
  const unsynced = Object.entries(sites)
    .filter(([, v]) => new Set(Object.values(v)).size !== 1)
    .map(
      ([pkg, v]) =>
        `${pkg}: ${Object.entries(v)
          .map(([k, val]) => `${k}=${val}`)
          .join(" ")}`,
    )
  check(
    "Solid pins stay synchronized across catalog/overrides/root",
    unsynced.length === 0,
    unsynced.length
      ? `Out of sync (run scripts/update-solid-window.mts): ${unsynced.join("; ")}`
      : "catalog, overrides, and root devDependencies pin the same Solid runtime version",
  )
}

// ─── 14. Stable window: matrix ⇄ pins ⇄ compiler metadata ⇄ router ─────
// PR 2 hand-seeds the stable window in tools/solid-matrix.json; from here on
// scripts/update-solid-window.mts rolls it. (a) compares raw strings with no
// range normalization, so a seeded-vs-derived mismatch is a real failure. (b)
// is offline by design: this gate is the fast pre-merge gate, and a skipped
// check is indistinguishable from a passing one, so a network error here
// would silently un-gate drift. Live registry resolution stays in
// set-solid-version.mjs (nightly) and the transition script.
console.log("\n§14 Solid stable window and compiler metadata:")
{
  const matrix = readJSON<{
    window: { low: string; mid: string; high: string }
    compiler?: string
    compilerPackage?: string
  }>("tools/solid-matrix.json")
  const workspace = readFileSync("pnpm-workspace.yaml", "utf8")
  const pinOf = (block: string, pkg: string): string | undefined => {
    const start = workspace.indexOf(`\n${block}\n`)
    if (start === -1) return undefined
    const bodyStart = start + block.length + 2
    const rest = workspace.slice(bodyStart)
    const endRel = rest.search(/^\S.*$/m)
    const body = rest.slice(0, endRel === -1 ? rest.length : endRel)
    const escaped = pkg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    return body.match(new RegExp(`^\\s*"?${escaped}"?:\\s*"([^"]+)"`, "m"))?.[1]
  }
  const root = readJSON<{ devDependencies: Record<string, string> }>("package.json")

  // (a) matrix.window.high == overrides == catalog == root devDeps, exact.
  const mismatches: string[] = []
  for (const pkg of ["solid-js", "@solidjs/web"]) {
    const sites = {
      "matrix.window.high": matrix?.window?.high,
      overrides: pinOf("overrides:", pkg),
      catalog: pinOf("catalog:", pkg),
      "package.json": root?.devDependencies?.[pkg],
    }
    if (new Set(Object.values(sites)).size !== 1) {
      mismatches.push(
        `${pkg}: ${Object.entries(sites)
          .map(([k, v]) => `${k}=${v}`)
          .join(" ")}`,
      )
    }
  }
  check(
    "matrix.window.high equals the runtime pins (exact)",
    mismatches.length === 0,
    mismatches.length
      ? `matrix/pin drift (run scripts/update-solid-window.mts): ${mismatches.join("; ")}`
      : "window.high, overrides, catalog, and root devDeps are one exact version",
  )

  // (b) Compiler watch-list metadata is installable in principle: a known
  // package name and a concrete non-prerelease version, since the watch-list
  // hint tells a human to install `${compilerPackage}@${compiler}`. A
  // babel-preset-solid value under a stable window is the 404 class that
  // burned the rc line (no stable 2.x exists; latest is the Solid 1 line).
  const knownCompilerPackages = new Set(["@solidjs/babel-plugin", "babel-preset-solid"])
  const stableWindow = /^\d+\.\d+\.\d+$/.test(matrix?.window?.high ?? "")
  const compilerOk =
    knownCompilerPackages.has(matrix?.compilerPackage ?? "") &&
    (!stableWindow || matrix?.compilerPackage === "@solidjs/babel-plugin") &&
    /^\d+\.\d+\.\d+$/.test(matrix?.compiler ?? "") &&
    !(matrix?.compiler ?? "").includes("-")
  check(
    "compiler metadata names an installable stable package/version",
    compilerOk,
    compilerOk
      ? `watch-list metadata: ${matrix?.compilerPackage}@${matrix?.compiler} (not installed, not overridden)`
      : `compilerPackage=${matrix?.compilerPackage} compiler=${matrix?.compiler} under window.high=${matrix?.window?.high}: on a stable window the compiler must be @solidjs/babel-plugin at a concrete stable version`,
  )

  // (c) Router drift: templates keep the LITERAL (they are install payloads
  // materialized outside this workspace; materialize.ts propagates
  // `overrides:` only, so the workspace override is the single source that
  // reaches generated projects). 30 of 31 templates declare the router —
  // tanstack-start-solid does not — so the count must be asserted too: a
  // version-equality check alone is vacuously true for a template that lost
  // the dependency, and a sort -u over the empty set prints the expected
  // version. The override key must also stay OUT of `catalog:`: §12/
  // CATALOGED_DEPS police catalog members and would forbid the very
  // template literals this check requires.
  const routerExpected = pinOf("overrides:", "@solidjs/router")
  const routerInCatalog = pinOf("catalog:", "@solidjs/router")
  const routerManifests = globSync("templates/*/package.json").sort()
  const routerOffenders: string[] = []
  let routerCount = 0
  for (const file of routerManifests) {
    const manifest = readJSON<{ dependencies?: Record<string, string> }>(file)
    const declared = manifest?.dependencies?.["@solidjs/router"]
    if (declared === undefined) continue
    routerCount += 1
    if (declared !== routerExpected) routerOffenders.push(`${file}="${declared}"`)
  }
  const routerReason =
    routerExpected === undefined
      ? 'pnpm-workspace.yaml has no overrides: "@solidjs/router" entry — the router version has no source of truth'
      : routerInCatalog !== undefined
        ? `@solidjs/router is in catalog: (${routerInCatalog}) — keep it overrides-only: materialize.ts propagates overrides, and §12 forbids non-catalog Solid refs`
        : routerCount !== 30
          ? `${routerCount} templates declare @solidjs/router, expected 30 — silently dropped or added declarations are drift`
          : `Router literals out of sync with overrides:${routerExpected}: ${routerOffenders.join(", ")}`
  check(
    "every template @solidjs/router literal matches the workspace override",
    routerExpected !== undefined &&
      routerInCatalog === undefined &&
      routerCount === 30 &&
      routerOffenders.length === 0,
    `Every template's @solidjs/router literal must equal the workspace overrides: entry (that is what materialize.ts propagates), and the router must stay out of catalog:. ${routerReason}`,
  )

  // (d) Generated scaffolds must never mint a prerelease peer again. Line 96
  // read "@solidjs/web": ">=2.0.0-beta" while line 97 already said "catalog:" —
  // the two peers disagreed, which is exactly the drift that shipped a
  // scaffold on a prerelease line after stable landed. generatePackageJson is
  // module-private (line 71), so no exported function and no manifest sweep
  // (it matches dependency keys, never a .ts string literal) can see this —
  // the static check is the entire net.
  check(
    "scaffold emits no prerelease peer range",
    !fileContains("tools/scaffold-primitive.ts", '">=2.0.0-beta"'),
    'scaffold-primitive.ts must emit "catalog:" for both Solid peers — a hardcoded ">=2.0.0-beta" makes every newly scaffolded primitive mint a prerelease peer',
  )
}

// ─── 25. Documentation link + metadata gate ───────────────────────────────
console.log("\n§25 Documentation links:")
check(
  "docs links + metadata contract",
  run("pnpm run docs:contract").ok,
  "Run `pnpm run docs:links` for the full link + contract report",
)

// ─── Summary ────────────────────────────────────────────────────────────
summarize("Structural Gate")
