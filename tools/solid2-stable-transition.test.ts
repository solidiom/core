/**
 * Guard for the Solid 2 stable-transition tooling (plan PR 1 step 5).
 *
 * Lives in `tools/` because `test:tools` runs
 * `vitest run --config vitest.config.ts ... tools/`, and the root config loads
 * `@solidjs/vite-plugin` — so this suite needs the same install as every other
 * suite in the repo, and nothing else: the scripts under test run as child
 * processes against a throwaway fixture root (SOLIDIOM_ROOT) and read their
 * version resolution from a local stub registry. No network, no install.
 *
 * Both cases are non-vacuous, i.e. each fails against the pre-fix code:
 *  (a) the transition script resolved `babel-preset-solid@<stable>` and aborted
 *      with a registry 404 (the class that blocked Task 69), and wrote a catalog
 *      FLOOR rather than the exact pins §13 compares;
 *  (b) the roller wrote a `>=low <3.0.0` catalog range, resurrected the retired
 *      `babel-preset-solid` override through `pin()`, and wrote the matrix first
 *      so a failed roll left the repo inconsistent.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { tmpdir } from "node:os"
import { spawnSync } from "node:child_process"

const REPO_ROOT = join(import.meta.dirname!, "..")

interface FixtureMatrix {
  window: { low: string; mid: string; high: string }
  compiler: string
  compilerPackage?: string
  peerRange: string
}

/**
 * Minimal stand-in for the three files every Solid write must keep in step, in
 * the shapes the real ones use: bare `solid-js:` key, quoted scoped keys, an
 * unrelated security override that must survive, and a `@solidjs/vite-plugin`
 * entry that the runtime writes must leave alone.
 */
function makeFixture(window: FixtureMatrix["window"], matrix: FixtureMatrix): string {
  const root = mkdtempSync(join(tmpdir(), "solid2-transition-"))
  mkdirSync(join(root, "tools"), { recursive: true })
  writeFileSync(join(root, "tools", "solid-matrix.json"), JSON.stringify(matrix, null, 2) + "\n")
  writeFileSync(
    join(root, "pnpm-workspace.yaml"),
    `packages:
  - "packages/*"

catalog:
  # Solid 2 line, tracked exactly.
  solid-js: "${window.high}"
  "@solidjs/web": "${window.high}"
  "@solidjs/vite-plugin": "3.0.1"

overrides:
  solid-js: "${window.high}"
  "@solidjs/web": "${window.high}"
  "@solidjs/vite-plugin": "3.0.1"
  # Security override — must survive a roll untouched.
  "esbuild@0.27": "^0.28.2"

peerDependencyRules:
  allowAny:
    - "solid-js"
    - "@solidjs/web"
`,
  )
  writeFileSync(
    join(root, "package.json"),
    JSON.stringify(
      {
        name: "fixture-root",
        private: true,
        devDependencies: {
          "solid-js": window.high,
          "@solidjs/web": window.high,
          "@solidjs/vite-plugin": "3.0.1",
        },
      },
      null,
      2,
    ) + "\n",
  )
  return root
}

/** Read a pin back out the way tools/structural-gate.ts §13 does. */
function pinOf(workspace: string, block: string, pkg: string): string | undefined {
  const start = workspace.indexOf(`\n${block}\n`)
  if (start === -1) return undefined
  const body = workspace.slice(start + block.length + 2)
  const endRel = body.search(/^\S.*$/m)
  const scoped = endRel === -1 ? body : body.slice(0, endRel)
  const escaped = pkg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  return scoped.match(new RegExp(`^\\s*"?${escaped}"?:\\s*"([^"]+)"`, "m"))?.[1]
}

function readFixture(root: string) {
  return {
    workspace: readFileSync(join(root, "pnpm-workspace.yaml"), "utf8"),
    matrix: JSON.parse(
      readFileSync(join(root, "tools", "solid-matrix.json"), "utf8"),
    ) as FixtureMatrix,
    pkg: JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
      devDependencies: Record<string, string>
    },
  }
}

/**
 * Run a script as a real child-process CLI invocation against the fixture root:
 * the guard must cover the entry point, exit code and stderr that CI sees, not
 * an imported function that skips argument parsing.
 */
function runScript(script: string, args: string[], root: string) {
  return spawnSync("npx", ["tsx", join(REPO_ROOT, script), ...args], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, SOLIDIOM_ROOT: root },
    timeout: 180_000,
  })
}

describe("solid2-stable-transition", () => {
  let root: string
  beforeEach(() => {
    root = makeFixture(
      { low: "2.0.0-rc.18", mid: "2.0.0-rc.20", high: "2.0.0-rc.21" },
      {
        description: "fixture",
        window: { low: "2.0.0-rc.18", mid: "2.0.0-rc.20", high: "2.0.0-rc.21" },
        compiler: "2.0.3",
        compilerPackage: "@solidjs/babel-plugin",
        peerRange: ">=2.0.0-rc.18 <3.0.0",
        lastUpdated: "2026-01-01",
      },
    )
  })
  afterEach(() => rmSync(root, { recursive: true, force: true }))

  it("resolves only the runtime pair — never babel-preset-solid@<stable>", () => {
    // Pre-fix this run aborted before any write:
    //   solid2-stable-transition: babel-preset-solid@2.0.1 could not be resolved
    //   on npm (HTTP 404)
    // The stub has no babel-preset-solid directory at all, so any attempt to
    // resolve it fails exactly the way the real registry does.
    const result = runScript("scripts/solid2-stable-transition.mts", ["2.0.1", "--dry-run"], root)
    expect(result.stdout + result.stderr).not.toMatch(/babel-preset-solid/)
    expect(result.status, result.stdout + result.stderr).toBe(0)
    // --dry-run writes nothing.
    expect(readFileSync(join(root, "pnpm-workspace.yaml"), "utf8")).toContain("2.0.0-rc.21")
    // 3 writes + 3 MANUAL bullets through the same printer (:205).
    expect(result.stdout.match(/•/g)?.length).toBe(6)
  })

  it("writes exact pins at all three sites and keeps compiler metadata", () => {
    // All three writes happen BEFORE the script's final `pnpm install` step, so
    // the fixture's missing install context cannot mask a bad write: any pin
    // mistake is visible here whether or not the install leg succeeds.
    runScript("scripts/solid2-stable-transition.mts", ["2.0.1"], root)
    const { workspace, matrix, pkg } = readFixture(root)

    for (const dep of ["solid-js", "@solidjs/web"]) {
      // (i) exact pins, never a floor: pre-fix the catalog got `>=2.0.0 <3.0.0`.
      expect(pinOf(workspace, "catalog:", dep), `${dep} catalog`).toBe("2.0.1")
      expect(pinOf(workspace, "overrides:", dep), `${dep} overrides`).toBe("2.0.1")
      expect(pkg.devDependencies[dep], `${dep} root devDep`).toBe("2.0.1")
    }
    expect(workspace).not.toMatch(/>=2\.0\.1 <3\.0\.0/)

    // The retired compiler key must not appear anywhere in the yaml.
    expect(workspace).not.toContain("babel-preset-solid")

    expect(matrix.window).toEqual({ low: "2.0.1", mid: "2.0.1", high: "2.0.1" })
    expect(matrix.peerRange).toBe("^2.0.0")
    expect(matrix.compiler).toBe("2.0.3")
    expect(matrix.compilerPackage).toBe("@solidjs/babel-plugin")

    // Block-scoped writes must leave neighbours alone.
    expect(pinOf(workspace, "overrides:", "esbuild@0.27")).toBe("^0.28.2")
    expect(pinOf(workspace, "catalog:", "@solidjs/vite-plugin")).toBe("3.0.1")
  })

  it("rejects a prerelease argument before writing anything", () => {
    const result = runScript("scripts/solid2-stable-transition.mts", ["2.0.0-rc.21"], root)
    expect(result.status).not.toBe(0)
    expect(result.stderr).toMatch(/stable \(non-prerelease\) version/)
    expect(readFileSync(join(root, "tools", "solid-matrix.json"), "utf8")).toContain("2.0.0-rc.18")
  })
})

describe("update-solid-window (stable roller)", () => {
  let root: string
  beforeEach(() => {
    // The hand-seeded post-transition window from Decision 4.
    root = makeFixture(
      { low: "2.0.4", mid: "2.0.4", high: "2.0.4" },
      {
        description: "fixture",
        window: { low: "2.0.0", mid: "2.0.2", high: "2.0.4" },
        compiler: "2.0.3",
        compilerPackage: "@solidjs/babel-plugin",
        peerRange: "^2.0.0",
        lastUpdated: "2026-01-01",
      },
    )
  })
  afterEach(() => rmSync(root, { recursive: true, force: true }))

  it("rolls a stable window to exact pins at all three sites", () => {
    const result = runScript("scripts/update-solid-window.mts", ["2.0.3"], root)
    expect(result.status, result.stdout + result.stderr).toBe(0)

    const { workspace, matrix, pkg } = readFixture(root)
    for (const dep of ["solid-js", "@solidjs/web"]) {
      expect(pinOf(workspace, "catalog:", dep), `${dep} catalog`).toBe("2.0.3")
      expect(pinOf(workspace, "overrides:", dep), `${dep} overrides`).toBe("2.0.3")
      expect(pkg.devDependencies[dep], `${dep} root devDep`).toBe("2.0.3")
    }
    // (i) the catalog must never become a range again.
    expect(workspace).not.toMatch(/>=2\.0\.\d+ <3\.0\.0/)
    // (ii) pin() must not resurrect the retired compiler override.
    expect(workspace).not.toContain("babel-preset-solid")

    // window shifts low←mid, mid←high, high←newHigh; peerRange follows the floor.
    expect(matrix.window).toEqual({ low: "2.0.2", mid: "2.0.4", high: "2.0.3" })
    expect(matrix.peerRange).toBe("^2.0.2")
    expect(matrix.compilerPackage).toBe("@solidjs/babel-plugin")

    expect(pinOf(workspace, "catalog:", "@solidjs/vite-plugin")).toBe("3.0.1")
    expect(pinOf(workspace, "overrides:", "esbuild@0.27")).toBe("^0.28.2")
  })

  it("aborts before any write when the version does not exist", () => {
    // (iv) Pre-fix, an unrelated failure mid-roll could leave solid-matrix.json
    // advanced while the yaml and package.json stayed behind: the matrix asserted
    // a window the workspace never got. Here the validator rejects 9.9.9 up
    // front, so all three files must still read the pre-roll state.
    const before = {
      matrix: readFileSync(join(root, "tools", "solid-matrix.json"), "utf8"),
      workspace: readFileSync(join(root, "pnpm-workspace.yaml"), "utf8"),
      pkg: readFileSync(join(root, "package.json"), "utf8"),
    }
    const result = runScript("scripts/update-solid-window.mts", ["9.9.9"], root)
    expect(result.status).not.toBe(0)
    expect(result.stderr).toMatch(/does not exist on npm/)
    expect(readFileSync(join(root, "tools", "solid-matrix.json"), "utf8")).toBe(before.matrix)
    expect(readFileSync(join(root, "pnpm-workspace.yaml"), "utf8")).toBe(before.workspace)
    expect(readFileSync(join(root, "package.json"), "utf8")).toBe(before.pkg)
  })

  it("keeps the window shift and prerelease-aware peer range", async () => {
    const mod = await import("../scripts/update-solid-window.mts")
    expect(mod.shiftWindow({ low: "2.0.0", mid: "2.0.2", high: "2.0.4" }, "2.0.5")).toEqual({
      low: "2.0.2",
      mid: "2.0.4",
      high: "2.0.5",
    })
    expect(mod.peerRangeFor({ low: "2.0.2", mid: "2.0.4", high: "2.0.5" })).toBe("^2.0.2")
    // `^2.0.0-rc.18` never matches stable 2.0.0, so a prerelease floor still
    // needs the explicit range form.
    expect(mod.peerRangeFor({ low: "2.0.0-rc.18", mid: "2.0.0", high: "2.0.1" })).toBe(
      ">=2.0.0-rc.18 <3.0.0",
    )
  })
})
