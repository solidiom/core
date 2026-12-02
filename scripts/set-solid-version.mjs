#!/usr/bin/env node
/**
 * Sets the Solid 2 toolchain version for a compatibility tier (low/mid/high)
 * used by the nightly CI matrix. Reads from tools/solid-matrix.json.
 *
 * Only the runtime packages (solid-js, @solidjs/web) get tier overrides. The
 * compiler is version-decoupled and, on the stable line, not installed at all:
 * `@solidjs/babel-plugin` is a pnpm-optional peer of @solidjs/vite-plugin, so
 * its version lives in tools/solid-matrix.json (`compiler` + `compilerPackage`)
 * as watch-list metadata and is validated here, never overridden. A hard
 * override would force-install whatever the matrix names, and
 * packages/cli/src/create/materialize.ts propagates workspace overrides into
 * every `solidiom create` project — dead entries would ship to users.
 *
 * Writes go to pnpm-workspace.yaml's `catalog:` and `overrides:` blocks. NOT to
 * package.json → pnpm.overrides: pnpm 10 gives the workspace file precedence and
 * silently ignores the root block, which is why nightly tiers previously
 * re-installed the committed versions instead of the tier.
 *
 * Existence of every resolved version is verified against the npm registry
 * before anything is written: a pnpm override pointing at a nonexistent
 * version fails *silently* (the override just never matches), which would let
 * the compat matrix test the pinned toolchain for every tier without warning.
 *
 * Usage: node scripts/set-solid-version.mjs <low|mid|high>
 */

import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"

const ROOT = process.env.SOLIDIOM_ROOT ?? resolve(import.meta.dirname, "..")
const RUNTIME_PACKAGES = ["solid-js", "@solidjs/web"]
/** Fallback only: matrix `compilerPackage` is optional, so a matrix written
 *  before the stable transition still resolves. Retained deliberately. */
const LEGACY_COMPILER_PACKAGE = "babel-preset-solid"

export async function assertVersionExists(pkg, version) {
  // Scoped names need the leading @ percent-encoded; the slash stays literal
  // (npm serves both forms for the package path, but `%40solidjs%2fweb` is 404).
  const url = `https://registry.npmjs.org/${encodeURIComponent(pkg).replace("%40", "@")}/${version}`
  let response
  try {
    response = await fetch(url)
  } catch (err) {
    console.error(
      `set-solid-version: cannot reach the npm registry to verify ${pkg}@${version}: ${err.message}`,
    )
    console.error("Refusing to write an unverified override (a silent no-op override is worse).")
    process.exit(1)
  }
  if (!response.ok) {
    console.error(
      `set-solid-version: ${pkg}@${version} does not exist on npm ` +
        `(registry returned HTTP ${response.status}).`,
    )
    console.error(
      "Fix tools/solid-matrix.json before running this script — a nonexistent override " +
        "target is silently ignored by pnpm, so the CI tier would silently test the wrong version.",
    )
    process.exit(1)
  }
}

/**
 * Block-scoped YAML value rewrite: keys may be bare or quoted (the catalog
 * writes `solid-js:` bare but `"@solidjs/web":` quoted). Same shape as
 * scripts/update-solid-window.mts, so both scripts edit these blocks the same
 * way and neither can leave the other's keys stale.
 */
export function pinYaml(block, pkg, version) {
  const escaped = pkg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const re = new RegExp(`(^\\s*"?${escaped}"?: )"[^"]+"`, "m")
  if (!re.test(block)) throw new Error(`no "${pkg}" entry in the expected block`)
  return block.replace(re, `$1"${version}"`)
}

export function blockRange(file, header) {
  const start = file.indexOf(`\n${header}\n`)
  if (start === -1) throw new Error(`no "${header}" block in pnpm-workspace.yaml`)
  const bodyStart = start + header.length + 2
  const rest = file.slice(bodyStart)
  // End at the next top-level key, not the first non-indented line: a blank
  // line between blocks would otherwise truncate the body to zero length.
  const endRel = rest.search(/^\S.*$/m)
  return [bodyStart, endRel === -1 ? file.length : bodyStart + endRel]
}

/** Rewrite the tier pins in pnpm-workspace.yaml's catalog: and overrides: blocks. */
export function applyTierToWorkspace(workspace, runtimeVersion) {
  const [catalogStart, catalogEnd] = blockRange(workspace, "catalog:")
  const [overridesStart, overridesEnd] = blockRange(workspace, "overrides:")

  let nextCatalog = workspace.slice(catalogStart, catalogEnd)
  let nextOverrides = workspace.slice(overridesStart, overridesEnd)
  for (const pkg of RUNTIME_PACKAGES) {
    nextCatalog = pinYaml(nextCatalog, pkg, runtimeVersion)
    nextOverrides = pinYaml(nextOverrides, pkg, runtimeVersion)
  }

  return catalogStart < overridesStart
    ? workspace.slice(0, catalogStart) +
        nextCatalog +
        workspace.slice(catalogEnd, overridesStart) +
        nextOverrides +
        workspace.slice(overridesEnd)
    : workspace.slice(0, overridesStart) +
        nextOverrides +
        workspace.slice(overridesEnd, catalogStart) +
        nextCatalog +
        workspace.slice(catalogEnd)
}

export async function setSolidTier(tier, deps = {}) {
  const assertVersion = deps.assertVersionExists ?? assertVersionExists

  const matrixPath = resolve(ROOT, "tools/solid-matrix.json")
  const matrix = JSON.parse(readFileSync(matrixPath, "utf-8"))
  const runtimeVersion = matrix.window[tier]
  const compilerPackage = matrix.compilerPackage ?? LEGACY_COMPILER_PACKAGE
  const compilerVersion = matrix.compiler

  if (!runtimeVersion) {
    throw new Error(`No version found for tier "${tier}" in solid-matrix.json`)
  }
  if (!compilerVersion) {
    throw new Error('No "compiler" field in solid-matrix.json (compiler metadata).')
  }

  for (const pkg of RUNTIME_PACKAGES) {
    await assertVersion(pkg, runtimeVersion)
  }
  // Validation only — the compiler is never overridden (see header).
  await assertVersion(compilerPackage, compilerVersion)

  const workspacePath = resolve(ROOT, "pnpm-workspace.yaml")
  const workspace = readFileSync(workspacePath, "utf-8")
  const next = applyTierToWorkspace(workspace, runtimeVersion)
  if (next !== workspace) writeFileSync(workspacePath, next)

  return { runtimeVersion, compilerPackage, compilerVersion }
}

async function main() {
  const tier = process.argv[2]
  if (!tier || !["low", "mid", "high"].includes(tier)) {
    console.error("Usage: set-solid-version.mjs <low|mid|high>")
    process.exit(1)
  }

  try {
    const { runtimeVersion, compilerPackage, compilerVersion } = await setSolidTier(tier)
    console.log(
      `Set Solid runtime tier override in pnpm-workspace.yaml: ${RUNTIME_PACKAGES.join(", ")} = ${runtimeVersion} ` +
        `(tier: ${tier}; compiler metadata ${compilerPackage}@${compilerVersion}, not overridden)`,
    )
  } catch (err) {
    console.error(`set-solid-version: ${err.message}`)
    process.exit(1)
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await main()
}
