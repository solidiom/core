import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import { RUNNER_VERSIONS } from "../src/versions.js"

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..")

function readRepoFile(relPath: string): string {
  return readFileSync(join(REPO_ROOT, relPath), "utf8")
}

describe("runner toolchain pins stay synchronized with solidiom/core", () => {
  it("matches root package.json pnpm and Playwright pins", () => {
    const pkg = JSON.parse(readRepoFile("package.json")) as {
      packageManager: string
      devDependencies: Record<string, string>
    }

    expect(pkg.packageManager).toMatch(new RegExp(`^pnpm@${RUNNER_VERSIONS.pnpm}\\+`))
    expect(pkg.devDependencies["@playwright/test"]).toBe(RUNNER_VERSIONS.playwright)
    expect(RUNNER_VERSIONS.playwrightImage).toContain(
      `v${RUNNER_VERSIONS.playwright}-noble@sha256:`,
    )
  })

  it("matches .mise.toml yarn and bun versions for CLI smoke tests", () => {
    const mise = readRepoFile(".mise.toml")
    expect(mise).toContain(`yarn = "${RUNNER_VERSIONS.yarn}"`)
    expect(mise).toContain(`bun = "${RUNNER_VERSIONS.bun}"`)
  })

  it("matches CI workflow Playwright digest and Node 24/26 matrix", () => {
    const ciPackages = readRepoFile(".github/workflows/ci-packages.yml")
    const ciRequired = readRepoFile(".github/workflows/ci-required.yml")

    expect(ciPackages).toContain(RUNNER_VERSIONS.playwrightImage)
    expect(ciPackages).toContain(`bun-version: "${RUNNER_VERSIONS.bun}"`)
    expect(ciRequired).toContain('NODE_VERSION: "24.0.0"')
    expect(RUNNER_VERSIONS.nodeToolcache).toContain("24.0.0")
    expect(RUNNER_VERSIONS.nodeToolcache.some((v) => v.startsWith("26."))).toBe(true)
  })

  it("pins actions/runner with a valid 64-char hex SHA-256 checksum", () => {
    expect(RUNNER_VERSIONS.actionsRunner).toMatch(/^\d+\.\d+\.\d+$/)
    expect(RUNNER_VERSIONS.actionsRunnerSha256).toMatch(/^[0-9a-f]{64}$/)
  })
})
