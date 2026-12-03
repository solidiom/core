#!/usr/bin/env npx tsx
/**
 * Rolls the Solid 2 stable support window.
 *
 * Shifts the 3-version window to include a new high version, dropping the
 * oldest. Updates pnpm-workspace.yaml catalog/overrides, the root
 * package.json devDependencies, and tools/solid-matrix.json to stay
 * synchronized.
 *
 * The runtime packages (solid-js, @solidjs/web) move with the window and are
 * pinned **exactly** at all three sites — tools/structural-gate.ts §13 compares
 * the three literals and a catalog range breaks it on the first roll.
 *
 * The compiler is metadata only. On the stable line `@solidjs/babel-plugin` is
 * a pnpm-optional peer of @solidjs/vite-plugin and nothing in this workspace
 * installs it, so its version lives in the matrix `compiler` field (version of
 * `compilerPackage`) and is refreshed from npm `latest`. It gets **no** catalog
 * or override entry: `pin()` rewrites an existing key whatever its name, so a
 * leftover `babel-preset-solid` call resurrects the retired Solid 1-line
 * override on every roll, and materialize.ts ships workspace overrides into
 * every `solidiom create` project.
 *
 * Writes land root-devDeps → workspace yaml → matrix, in that order: the matrix
 * is the record of the state the other two files are in, so writing it first
 * leaves a repo that claims a roll it never applied if a later write throws.
 *
 * Usage:
 *   npx tsx scripts/update-solid-window.mts <new-high-version>
 *   npx tsx scripts/update-solid-window.mts 2.0.5
 *   npx tsx scripts/update-solid-window.mts 2.0.5 --dry-run
 */
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const ROOT = process.env.SOLIDIOM_ROOT ?? join(import.meta.dirname!, "..")
const dryRun = process.argv.includes("--dry-run")

interface SolidMatrix {
  description: string
  window: { low: string; mid: string; high: string }
  /** Version of `compilerPackage`; watch-list metadata, never a pin. */
  compiler: string
  /** Which compiler package `compiler` versions; defaults to the legacy name. */
  compilerPackage?: string
  peerRange: string
  lastUpdated: string
}

/**
 * Injectable so the guard test runs offline. Deliberately NOT a try/catch around
 * the real fetch: an unreachable registry must never read as a verified version.
 */
export type VersionValidator = (
  pkg: string,
  version: string,
) => Promise<{ ok: boolean; status?: number }>

export const defaultValidate: VersionValidator = async (pkg, version) => {
  const response = await fetch(`https://registry.npmjs.org/${pkg}/${version}`)
  return { ok: response.ok, status: response.status }
}

/** Shift a saturated 3-version window: old mid becomes low, old high becomes mid. */
export function shiftWindow(window: SolidMatrix["window"], newHigh: string): SolidMatrix["window"] {
  return { low: window.mid, mid: window.high, high: newHigh }
}

/**
 * Prerelease-aware peer range from the window floor: `^2.0.0-rc.X` never matches
 * the stable `2.0.0` release under npm semver, so prerelease windows use an
 * explicit >=floor <major range and stable windows use ^floor.
 */
export function peerRangeFor(window: SolidMatrix["window"]): string {
  const isPrerelease = /-(alpha|beta|rc|next|canary|experimental)\./.test(window.low)
  const major = window.low.replace(/-.*$/, "").split(".")[0]
  return isPrerelease ? `>=${window.low} <${Number(major) + 1}.0.0` : `^${window.low}`
}

/** Block-scoped YAML value rewrite; keys may be bare or quoted. */
export function pin(block: string, pkg: string, version: string): string {
  const escaped = pkg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const re = new RegExp(`(^\\s*"?${escaped}"?: )"[^"]+"`, "m")
  if (!re.test(block)) throw new Error(`no "${pkg}" entry in the expected block`)
  return block.replace(re, `$1"${version}"`)
}

export function blockRange(file: string, header: string): readonly [number, number] {
  const start = file.indexOf(`\n${header}\n`)
  if (start === -1) throw new Error(`no "${header}" block in pnpm-workspace.yaml`)
  const bodyStart = start + header.length + 2
  const rest = file.slice(bodyStart)
  // The block ends at the next top-level key, not merely the first non-indented
  // line: a blank line between blocks would otherwise truncate the body.
  const endRel = rest.search(/^\S.*$/m)
  return [bodyStart, endRel === -1 ? file.length : bodyStart + endRel]
}

/**
 * Rewrite the runtime pins in pnpm-workspace.yaml. `pin()` only rewrites values
 * of keys that already exist — it never adds or removes any — so both runtime
 * keys are rewritten explicitly (otherwise one silently keeps the old version)
 * and unrelated entries such as `@solidjs/vite-plugin` survive untouched.
 */
export function rollWorkspace(workspace: string, newHigh: string): string {
  const [catalogStart, catalogEnd] = blockRange(workspace, "catalog:")
  const [overridesStart, overridesEnd] = blockRange(workspace, "overrides:")

  let nextCatalog = workspace.slice(catalogStart, catalogEnd)
  let nextOverrides = workspace.slice(overridesStart, overridesEnd)
  for (const pkg of ["solid-js", "@solidjs/web"]) {
    nextCatalog = pin(nextCatalog, pkg, newHigh)
    nextOverrides = pin(nextOverrides, pkg, newHigh)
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

/** Roll root devDependencies to the new high. */
export function rollRootDevDeps(pkgJsonText: string, newHigh: string): string {
  const pkg = JSON.parse(pkgJsonText)
  for (const name of ["solid-js", "@solidjs/web"]) {
    if (pkg.devDependencies?.[name]) pkg.devDependencies[name] = newHigh
  }
  return JSON.stringify(pkg, null, 2) + "\n"
}

/** Roll the matrix record: window, peer range, compiler metadata refresh. */
export function rollMatrix(
  matrixText: string,
  newHigh: string,
  compilerVersion: string,
  today = new Date().toISOString().slice(0, 10),
): string {
  const matrix: SolidMatrix = JSON.parse(matrixText)
  const next: SolidMatrix = {
    ...matrix,
    window: shiftWindow(matrix.window, newHigh),
    compiler: compilerVersion,
    peerRange: peerRangeFor(shiftWindow(matrix.window, newHigh)),
    lastUpdated: today,
  }
  return JSON.stringify(next, null, 2) + "\n"
}

export async function rollSolidWindow(
  newHigh: string,
  options: { dryRun?: boolean; skipCompilerRefresh?: boolean } = {},
  deps: { validate?: VersionValidator; resolveLatest?: (pkg: string) => Promise<string> } = {},
): Promise<{ changes: string[]; workspace: string; matrix: string; pkg: string }> {
  const validate = deps.validate ?? defaultValidate
  const dry = options.dryRun ?? dryRun

  // Fail loud: a nonexistent override target is silently ignored by pnpm, so an
  // unverified bump would quietly leave the workspace on the old version.
  for (const pkg of ["solid-js", "@solidjs/web"]) {
    const { ok, status } = await validate(pkg, newHigh)
    if (!ok) {
      throw new Error(`${pkg}@${newHigh} does not exist on npm (HTTP ${status ?? "unreachable"})`)
    }
  }

  const matrixPath = join(ROOT, "tools/solid-matrix.json")
  const workspacePath = join(ROOT, "pnpm-workspace.yaml")
  const pkgPath = join(ROOT, "package.json")

  const matrixText = readFileSync(matrixPath, "utf8")
  const matrix: SolidMatrix = JSON.parse(matrixText)
  if (!matrix.compiler) {
    throw new Error('matrix has no "compiler" field; refusing to guess.')
  }
  const compilerPackage = matrix.compilerPackage ?? "babel-preset-solid"

  const oldWindow = { ...matrix.window }
  const newWindow = shiftWindow(oldWindow, newHigh)
  const newPeerRange = peerRangeFor(newWindow)

  // Compiler metadata refresh from npm latest. Metadata only: no override, no
  // catalog entry (see header). Skippable so the guard test stays offline.
  let compilerVersion = matrix.compiler
  if (!options.skipCompilerRefresh) {
    const resolveLatest =
      deps.resolveLatest ??
      (async (pkg: string) => {
        const response = await fetch(`https://registry.npmjs.org/${pkg}/latest`)
        if (!response.ok) {
          throw new Error(`${pkg}@latest could not be resolved on npm (HTTP ${response.status})`)
        }
        const manifest = (await response.json()) as { version?: string }
        if (!manifest.version) throw new Error(`${pkg}@latest resolved without a version`)
        return manifest.version
      })
    compilerVersion = await resolveLatest(compilerPackage)
  }

  const nextMatrixText = rollMatrix(matrixText, newHigh, compilerVersion)
  const nextWorkspace = rollWorkspace(readFileSync(workspacePath, "utf8"), newHigh)
  const nextPkg = rollRootDevDeps(readFileSync(pkgPath, "utf8"), newHigh)

  console.log("Solid 2 window update:")
  console.log(`  Old: ${oldWindow.low} / ${oldWindow.mid} / ${oldWindow.high}`)
  console.log(`  New: ${newWindow.low} / ${newWindow.mid} / ${newWindow.high}`)
  console.log(`  Peer range: ${newPeerRange}`)
  console.log(`  Override + catalog (installed): ${newHigh} (exact)`)
  console.log(`  Compiler metadata: ${compilerPackage}@${compilerVersion} (not overridden)`)
  console.log()

  const changes: string[] = []
  // Write order: root devDeps, then the workspace yaml, then the matrix — the
  // matrix asserts the state the other two files are in, so it must not land
  // before they do (a throw mid-roll would otherwise leave the repo claiming a
  // window it never moved to).
  console.log("  [1/3] package.json")
  if (!dry) writeFileSync(pkgPath, nextPkg)
  changes.push(`package.json: devDependencies solid-js, @solidjs/web -> ${newHigh}`)

  console.log("  [2/3] pnpm-workspace.yaml")
  if (!dry) writeFileSync(workspacePath, nextWorkspace)
  changes.push(`pnpm-workspace.yaml: catalog + overrides solid-js, @solidjs/web -> ${newHigh}`)

  console.log("  [3/3] tools/solid-matrix.json")
  if (!dry) writeFileSync(matrixPath, nextMatrixText)
  changes.push(
    `tools/solid-matrix.json: window ${newWindow.low}/${newWindow.mid}/${newWindow.high}, peerRange ${newPeerRange}, compiler ${compilerPackage}@${compilerVersion}`,
  )

  console.log()
  if (dry) {
    console.log("DRY RUN — no files were written.")
  } else {
    console.log("Done. Run `pnpm install` to apply the new versions.")
    console.log("Remember to create a changeset if this affects package compatibility.")
  }

  return { changes, workspace: nextWorkspace, matrix: nextMatrixText, pkg: nextPkg }
}

async function main() {
  const newHigh = process.argv[2]
  if (!newHigh || newHigh.startsWith("--")) {
    console.error("Usage: npx tsx scripts/update-solid-window.mts <new-high-version>")
    console.error("Example: npx tsx scripts/update-solid-window.mts 2.0.5")
    process.exit(1)
  }
  try {
    await rollSolidWindow(newHigh)
  } catch (err) {
    console.error(`update-solid-window: ${(err as Error).message}`)
    process.exit(1)
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await main()
}
