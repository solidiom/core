import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterAll, describe, expect, it } from "vitest"
import {
  auditV1Acceptance,
  atRecordReportsPass,
  findPrereleaseDeps,
  findPrereleaseSolidPins,
} from "./v1-acceptance-gate"

const tempRoots: string[] = []
afterAll(() => {
  for (const root of tempRoots) rmSync(root, { recursive: true, force: true })
})

function makeRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "solidiom-v1-gate-"))
  tempRoots.push(root)
  return root
}

function write(root: string, path: string, content: string): void {
  const fullPath = join(root, path)
  mkdirSync(join(fullPath, ".."), { recursive: true })
  writeFileSync(fullPath, content)
}

/** A fully-GA-ready fixture: one stable primitive with docs + passing AT record. */
function writeReadyPrimitive(root: string, name = "button"): void {
  write(
    root,
    "registry/index.json",
    JSON.stringify({
      version: 4,
      primitives: [
        {
          name,
          status: "stable",
          documentationStatus: "complete",
          hasAccessibilityEvidence: true,
        },
      ],
    }),
  )
  write(
    root,
    `packages/${name}/package.json`,
    JSON.stringify({ name: `@solidiom/${name}`, dependencies: { "solid-js": "catalog:" } }),
  )
  write(root, `packages/${name}/docs/accessibility/contract.md`, "# contract\n")
  write(root, `packages/${name}/docs/overview.md`, "# overview\n")
  write(
    root,
    `docs/at-audit-results/${name}.md`,
    `# AT\n\n| Field | Value |\n| - | - |\n| Outcome              | pass                     |\n`,
  )
  write(root, "pnpm-workspace.yaml", 'catalog:\n  solid-js: "2.0.4"\n  "@solidjs/web": "2.0.4"\n')
}

describe("findPrereleaseDeps", () => {
  it("flags pinned prerelease ranges but not stable or catalog/workspace", () => {
    expect(findPrereleaseDeps({ "solid-js": "2.0.0-rc.2" })).toEqual(["solid-js@2.0.0-rc.2"])
    expect(findPrereleaseDeps({ "@foo/bar": "^1.0.0-beta.3" })).toEqual(["@foo/bar@^1.0.0-beta.3"])
    expect(findPrereleaseDeps({ a: "catalog:", b: "workspace:*", c: "*" })).toEqual([])
    expect(findPrereleaseDeps({ a: "^2.0.0", b: "2.0.4", c: "~6.0.3" })).toEqual([])
  })
  it("honors the documented exceptions allowlist", () => {
    expect(findPrereleaseDeps({ clipanion: "4.0.0-rc.4" })).toEqual([])
    expect(findPrereleaseDeps({ "@tanstack/solid-start": "2.0.0-rc.10" })).toEqual([])
  })
})

describe("findPrereleaseSolidPins", () => {
  const yaml = 'catalog:\n  solid-js: "2.0.0-rc.21"\n  "@solidjs/web": "2.0.4"\n'
  it("flags a prerelease pin among Solid toolchain entries", () => {
    expect(findPrereleaseSolidPins(yaml)).toEqual(["solid-js@2.0.0-rc.21"])
  })
  it("is clean when every Solid pin is stable", () => {
    expect(findPrereleaseSolidPins('catalog:\n  solid-js: "2.0.4"\n')).toEqual([])
  })
})

describe("atRecordReportsPass", () => {
  it("matches a passing outcome row and rejects others", () => {
    expect(atRecordReportsPass("| Outcome              | pass                     |")).toBe(true)
    expect(atRecordReportsPass("| Outcome              | fail                     |")).toBe(false)
    expect(atRecordReportsPass("no outcome row")).toBe(false)
  })
})

describe("auditV1Acceptance", () => {
  it("passes a fully GA-ready tree", () => {
    const root = makeRoot()
    writeReadyPrimitive(root)
    const report = auditV1Acceptance(root)
    expect(report.ok).toBe(true)
    expect(report.failures).toEqual([])
  })

  it("ignores experimental primitives for docs/AT requirements", () => {
    const root = makeRoot()
    writeReadyPrimitive(root)
    // Add an experimental primitive with no docs/AT — must not fail the gate.
    write(
      root,
      "registry/index.json",
      JSON.stringify({
        primitives: [
          {
            name: "button",
            status: "stable",
            documentationStatus: "complete",
            hasAccessibilityEvidence: true,
          },
          {
            name: "chart",
            status: "experimental",
            documentationStatus: "draft",
            hasAccessibilityEvidence: false,
          },
        ],
      }),
    )
    const report = auditV1Acceptance(root)
    expect(report.failures.map((f) => f.subject)).not.toContain("chart")
    expect(report.ok).toBe(true)
  })

  it("reports a prerelease runtime dep on a stable package", () => {
    const root = makeRoot()
    writeReadyPrimitive(root)
    write(
      root,
      "packages/button/package.json",
      JSON.stringify({ name: "@solidiom/button", peerDependencies: { "solid-js": "2.0.0-rc.2" } }),
    )
    const report = auditV1Acceptance(root, { category: "prerelease-deps" })
    expect(report.ok).toBe(false)
    expect(
      report.failures.some(
        (f) => f.category === "prerelease-deps" && f.subject === "@solidiom/button",
      ),
    ).toBe(true)
  })

  it("reports a prerelease Solid toolchain pin", () => {
    const root = makeRoot()
    writeReadyPrimitive(root)
    write(root, "pnpm-workspace.yaml", 'catalog:\n  solid-js: "2.0.0-rc.21"\n')
    const report = auditV1Acceptance(root, { category: "solid-pins" })
    expect(report.ok).toBe(false)
    expect(
      report.failures.some((f) => f.category === "solid-pins" && f.subject === "solid-js"),
    ).toBe(true)
  })

  it("reports a stable primitive missing complete docs", () => {
    const root = makeRoot()
    writeReadyPrimitive(root)
    write(
      root,
      "registry/index.json",
      JSON.stringify({
        primitives: [
          {
            name: "button",
            status: "stable",
            documentationStatus: "draft",
            hasAccessibilityEvidence: true,
          },
        ],
      }),
    )
    const report = auditV1Acceptance(root, { category: "docs" })
    expect(report.ok).toBe(false)
    expect(
      report.failures.some((f) => f.category === "docs" && /documentationStatus/.test(f.message)),
    ).toBe(true)
  })

  it("reports a stable primitive missing its on-disk docs files", () => {
    const root = makeRoot()
    writeReadyPrimitive(root)
    rmSync(join(root, "packages/button/docs/overview.md"))
    const report = auditV1Acceptance(root, { category: "docs" })
    expect(report.ok).toBe(false)
    expect(report.failures.some((f) => /overview\.md/.test(f.message))).toBe(true)
  })

  it("reports a stable primitive with a missing or failing AT record", () => {
    const root = makeRoot()
    writeReadyPrimitive(root)
    write(
      root,
      "docs/at-audit-results/button.md",
      "# AT\n\n| Outcome              | fail                     |\n",
    )
    let report = auditV1Acceptance(root, { category: "at-audit" })
    expect(report.ok).toBe(false)
    expect(report.failures.some((f) => /Outcome: pass/.test(f.message))).toBe(true)

    rmSync(join(root, "docs/at-audit-results/button.md"))
    report = auditV1Acceptance(root, { category: "at-audit" })
    expect(report.ok).toBe(false)
    expect(report.failures.some((f) => /missing docs\/at-audit-results/.test(f.message))).toBe(true)
  })

  it("reports a missing/empty registry as a blocker", () => {
    const root = makeRoot()
    writeReadyPrimitive(root)
    rmSync(join(root, "registry/index.json"))
    const report = auditV1Acceptance(root, { category: "docs" })
    expect(report.ok).toBe(false)
    expect(report.failures.some((f) => f.subject === "registry")).toBe(true)
  })
})
