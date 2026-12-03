/**
 * Stable v1 acceptance gate (ga-plan Task 70).
 *
 * The durable checks that promote Solidiom from the 0.x beta line to a 1.0.0 GA
 * release. Three families, all asserted against the authoritative registry
 * metadata (`registry/index.json`) which already tracks per-primitive
 * `status` / `documentationStatus` / `hasAccessibilityEvidence`:
 *
 *   1. No prerelease runtime dependencies, outside a small allowlist of packages
 *      that have no stable upstream release (mirrors docs/plans/ga-plan.md §2).
 *      The Solid toolchain (catalog/overrides pins) is checked separately: those
 *      resolve into every published peer, so a prerelease there is a hard blocker.
 *   2. Full docs — every registry-`stable` primitive declares
 *      `documentationStatus: "complete"` and ships an a11y `contract.md` + `overview.md`.
 *   3. AT audit — every registry-`stable` primitive declares
 *      `hasAccessibilityEvidence: true`, has a `docs/at-audit-results/<name>.md`
 *      record, and that record reports `Outcome: pass`.
 *
 * A primitive still marked `experimental` is legitimately not GA-ready and is
 * excluded from the docs/AT requirements. The invariant the gate protects is:
 * nothing ships as `stable` without complete docs and a passing AT record.
 *
 * Usage: pnpm exec tsx tools/v1-acceptance-gate.ts
 */

import { existsSync, readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"

const DEFAULT_ROOT = join(import.meta.dirname ?? "", "..")

/** A pinned version (not a bare `^major`) carrying a `-prerelease` tag. */
const PRERELEASE_RE = /-\d*[a-z0-9]+[.\w-]*$/i

/**
 * Packages whose only published release is a prerelease upstream — there is no
 * stable version to move to, so pinning the prerelease is not a GA blocker.
 * Mirrors the documented exceptions in docs/plans/ga-plan.md §2. Keep the list
 * small and justified; every entry needs a reason it cannot be a stable pin.
 */
export const PRERELEASE_ALLOWLIST = new Set([
  // latest is 4.0.0-rc.4; no stable 4.x published (CLI command framework).
  "clipanion",
])
/** Prefix allowlist: adapters whose upstream has no stable 2.x line yet. */
export const PRERELEASE_ALLOWLIST_PREFIXES = ["@tanstack/"]

/** The Solid toolchain whose catalog/overrides pins flow into every peer. */
export const SOLID_TOOLCHAIN_PACKAGES = [
  "solid-js",
  "@solidjs/web",
  "@solidjs/router",
  "@solidjs/vite-plugin",
  "@solidjs/babel-plugin",
  "babel-preset-solid",
]

export interface V1GateFailure {
  category: "prerelease-deps" | "solid-pins" | "docs" | "at-audit"
  subject: string
  message: string
}

export interface V1GateReport {
  ok: boolean
  failures: V1GateFailure[]
}

export interface V1GateOptions {
  /** Restrict to one category (for focused tests / diagnostics). */
  category?: V1GateFailure["category"]
}

interface PackageJsonLite {
  name?: string
  private?: boolean
  dependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
}

interface RegistryPrimitive {
  name: string
  status?: string
  documentationStatus?: string
  hasAccessibilityEvidence?: boolean
}

function readJson<T>(path: string): T | null {
  try {
    return JSON.parse(readFileSync(path, "utf8")) as T
  } catch {
    return null
  }
}

function readText(path: string): string {
  try {
    return readFileSync(path, "utf8")
  } catch {
    return ""
  }
}

function isPrereleaseRange(range: string): boolean {
  if (!range || range === "catalog:" || range === "workspace:*" || range === "*") return false
  return PRERELEASE_RE.test(range)
}

function isAllowlisted(dep: string): boolean {
  return (
    PRERELEASE_ALLOWLIST.has(dep) ||
    PRERELEASE_ALLOWLIST_PREFIXES.some((prefix) => dep.startsWith(prefix))
  )
}

/** Scans a {dep: range} map, returning the offending non-allowlisted prerelease pins. */
export function findPrereleaseDeps(deps: Record<string, string>): string[] {
  const offenders: string[] = []
  for (const [dep, range] of Object.entries(deps)) {
    if (!isPrereleaseRange(range)) continue
    if (isAllowlisted(dep)) continue
    offenders.push(`${dep}@${range}`)
  }
  return offenders
}

/** Lists prerelease pins among the Solid toolchain entries in a pnpm-workspace.yaml. */
export function findPrereleaseSolidPins(workspaceYaml: string): string[] {
  const offenders: string[] = []
  const seen = new Set<string>()
  for (const pkg of SOLID_TOOLCHAIN_PACKAGES) {
    if (seen.has(pkg)) continue
    seen.add(pkg)
    const esc = pkg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const match = workspaceYaml.match(new RegExp(`^\\s*"?${esc}"?:\\s*"([^"]+)"`, "m"))
    if (match && PRERELEASE_RE.test(match[1])) offenders.push(`${pkg}@${match[1]}`)
  }
  return offenders
}

const AT_OUTCOME_PASS_RE = /\|\s*Outcome\s*\|\s*pass\s*\|/i

/** True if an AT verification record reports a passing outcome. */
export function atRecordReportsPass(recordContent: string): boolean {
  return AT_OUTCOME_PASS_RE.test(recordContent)
}

function listPackageJsons(root: string): string[] {
  const packagesDir = join(root, "packages")
  try {
    return readdirSync(packagesDir)
      .map((dir) => join(packagesDir, dir, "package.json"))
      .filter((path) => existsSync(path))
  } catch {
    return []
  }
}

/** Runs the three v1 acceptance families against `root`. */
export function auditV1Acceptance(root = DEFAULT_ROOT, options: V1GateOptions = {}): V1GateReport {
  const failures: V1GateFailure[] = []
  const want = (category: V1GateFailure["category"]): boolean =>
    !options.category || options.category === category

  // 1. Prerelease runtime deps across every non-private workspace package.
  if (want("prerelease-deps")) {
    for (const packageJsonPath of listPackageJsons(root)) {
      const pkg = readJson<PackageJsonLite>(packageJsonPath)
      if (!pkg || pkg.private || !pkg.name) continue
      const runtime = { ...pkg.dependencies, ...pkg.peerDependencies }
      for (const offender of findPrereleaseDeps(runtime)) {
        failures.push({
          category: "prerelease-deps",
          subject: pkg.name,
          message: `GA must not ship prerelease runtime dep ${offender}. If upstream has no stable release, add it to PRERELEASE_ALLOWLIST with a justification and a ga-plan §2 exception note.`,
        })
      }
    }
  }

  // 1b. Solid toolchain pins (catalog + overrides) must be stable.
  if (want("solid-pins")) {
    const workspace = readText(join(root, "pnpm-workspace.yaml"))
    for (const offender of findPrereleaseSolidPins(workspace)) {
      failures.push({
        category: "solid-pins",
        subject: offender.split("@")[0],
        message: `pnpm-workspace.yaml pins Solid toolchain ${offender} to a prerelease; a GA peer must resolve to a stable Solid.`,
      })
    }
  }

  const registry = readJson<{ primitives?: RegistryPrimitive[] }>(join(root, "registry/index.json"))
  const stable = (registry?.primitives ?? []).filter((p) => p.status === "stable")

  // 2. Full docs for stable primitives.
  if (want("docs")) {
    if (!registry || (registry.primitives?.length ?? 0) === 0) {
      failures.push({
        category: "docs",
        subject: "registry",
        message:
          "registry/index.json missing or empty primitives[] — regenerate with `pnpm registry:build`.",
      })
    }
    for (const primitive of stable) {
      if (primitive.documentationStatus !== "complete") {
        failures.push({
          category: "docs",
          subject: primitive.name,
          message: `stable primitive declares documentationStatus=${String(primitive.documentationStatus)} (expected "complete").`,
        })
      }
      for (const doc of [
        `packages/${primitive.name}/docs/accessibility/contract.md`,
        `packages/${primitive.name}/docs/overview.md`,
      ]) {
        if (!existsSync(join(root, doc))) {
          failures.push({ category: "docs", subject: primitive.name, message: `missing ${doc}.` })
        }
      }
    }
  }

  // 3. AT audit for stable primitives.
  if (want("at-audit")) {
    for (const primitive of stable) {
      if (!primitive.hasAccessibilityEvidence) {
        failures.push({
          category: "at-audit",
          subject: primitive.name,
          message:
            "stable primitive declares hasAccessibilityEvidence=false (expected a passing AT record).",
        })
      }
      const recordRel = `docs/at-audit-results/${primitive.name}.md`
      const record = readText(join(root, recordRel))
      if (!record) {
        failures.push({
          category: "at-audit",
          subject: primitive.name,
          message: `missing ${recordRel}.`,
        })
      } else if (!atRecordReportsPass(record)) {
        failures.push({
          category: "at-audit",
          subject: primitive.name,
          message: `${recordRel} does not report Outcome: pass.`,
        })
      }
    }
  }

  return { ok: failures.length === 0, failures }
}

function main(): void {
  const report = auditV1Acceptance()
  if (report.failures.length === 0) {
    console.log("✓ Stable v1 acceptance gate passed (no prerelease deps, full docs, AT audit).")
    return
  }
  console.error(`✗ Stable v1 acceptance gate: ${report.failures.length} failure(s)`)
  for (const failure of report.failures) {
    console.error(`  [${failure.category}] ${failure.subject}: ${failure.message}`)
  }
  process.exit(1)
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main()
}
