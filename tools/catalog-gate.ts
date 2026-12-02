/**
 * Catalog gate — enforces a single source of truth for Solid dependencies.
 *
 * Every workspace package must reference the shared pnpm catalog for the Solid
 * runtime and plugin packages rather than hardcoding a version. This prevents the drift
 * that let some 0.4.0 packages advertise a beta peer range while the workspace
 * actually installed the RC build.
 *
 * The rule: in any dependencies / devDependencies / peerDependencies section,
 * the packages listed in CATALOGED_DEPS must use the value "catalog:" (or a
 * named catalog "catalog:<name>"). Any concrete version string is a failure.
 *
 * EXCLUSIONS is the escape hatch, keyed "<pkg-dir>:<section>:<dep>". A publishable
 * library that must ship a real semver range instead of the workspace-only
 * `catalog:` keyword registers the one entry it needs, with its reason. A
 * package-wide bypass would also un-gate that package's solid-js/@solidjs/web
 * entries, which is never correct.
 *
 * The real version lives in exactly one place: the `catalog:` (and `overrides`)
 * blocks of pnpm-workspace.yaml. Bumping Solid is a one-line edit there.
 *
 * Run via: pnpm run deps:catalog-gate
 * Or:      pnpm exec tsx tools/catalog-gate.ts
 */

import { readFileSync, globSync } from "node:fs"
import { join } from "node:path"

const CATALOGED_DEPS = new Set(["solid-js", "@solidjs/web", "@solidjs/vite-plugin"])

/** Keyed `<pkg-dir>:<section>:<dep>`; see the header for why this is per-entry. */
export const CATALOG_EXCLUSIONS: Record<string, string> = {
  // Publishable library: ships a real `^3.0.1` range to npm consumers. The
  // `catalog:` keyword is pnpm-workspace-only and would break any install of
  // the published tarball. tools/structural-gate.ts §12 keeps the same entry.
  "astrojs-solid-next:dependencies:@solidjs/vite-plugin":
    "publishable library ships a real range, not the workspace-only catalog: keyword",
}

const DEP_SECTIONS = [
  "dependencies",
  "devDependencies",
  "peerDependencies",
  "optionalDependencies",
] as const

const isCatalogRef = (value: string): boolean =>
  value === "catalog:" || value.startsWith("catalog:")

const packageFiles = globSync("packages/*/package.json", {
  cwd: process.cwd(),
}).sort()

/** `packages/<dir>/package.json` → `<dir>:<section>:<dep>` — the exclusion key namespace. */
export const exclusionKey = (rel: string, section: string, name: string): string =>
  `${rel.replace(/^packages\//, "").replace(/\/package\.json$/, "")}:${section}:${name}`

export interface CatalogViolation {
  file: string
  section: string
  name: string
  value: string
}

/**
 * Shared with tools/structural-gate.ts §12: both surfaces sweep the same
 * manifests with the same set and the same exclusions, so they cannot drift
 * into one passing and one failing over the same declaration.
 */
export function findCatalogViolations(
  packageFiles: string[],
  read: (file: string) => string = (f) => readFileSync(join(process.cwd(), f), "utf8"),
): CatalogViolation[] {
  const found: CatalogViolation[] = []
  for (const rel of packageFiles) {
    let pkg: Record<string, unknown>
    try {
      pkg = JSON.parse(read(rel))
    } catch (err) {
      console.error(`Failed to parse ${rel}: ${(err as Error).message}`)
      process.exitCode = 1
      continue
    }
    for (const section of DEP_SECTIONS) {
      const deps = pkg[section] as Record<string, string> | undefined
      if (!deps) continue
      for (const [name, value] of Object.entries(deps)) {
        if (CATALOGED_DEPS.has(name) && !isCatalogRef(value)) {
          if (exclusionKey(rel, section, name) in CATALOG_EXCLUSIONS) continue
          found.push({ file: rel, section, name, value })
        }
      }
    }
  }
  return found
}

export { CATALOGED_DEPS }

// CLI only: importing this module for its exports must not report or exit.
if (import.meta.url === `file://${process.argv[1]}`) {
  const violations = findCatalogViolations(packageFiles)

  console.log("Catalog Gate (deps:catalog-gate)\n")

  if (violations.length === 0) {
    console.log(`✓ All Solid deps across ${packageFiles.length} packages use the shared catalog.`)
    process.exit(0)
  }

  console.error(`✗ ${violations.length} Solid dependency declaration(s) bypass the catalog:\n`)
  for (const v of violations) {
    console.error(`  ${v.file}`)
    console.error(`    ${v.section}.${v.name} = "${v.value}"  → expected "catalog:"`)
  }
  console.error(
    '\nFix: set the version to "catalog:" and define the real version once in' +
      "\nthe `catalog:` block of pnpm-workspace.yaml.",
  )
  process.exit(1)
}
