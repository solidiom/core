/**
 * Document metadata contract for repo-root `docs/`.
 *
 * The website publishes a curated subset of `docs/` under `/docs/<area>/<slug>/`.
 * Two things decide publication, and this module is the only place that knows
 * either: the directory glob below (Q2's committed publishable list, documented in
 * `docs/README.md`) and the frontmatter contract that `tools/check-doc-links.ts`
 * enforces and `apps/site/src/content.config.ts` consumes.
 *
 * Keeping it here means the gate and the Astro collection can never disagree about
 * whether a document is published — a doc the site renders but the gate ignores is
 * an unchecked public page, which is the exact hole this module closes.
 */

/** Values `lifecycle` may take; see the Lifecycle table in `docs/README.md`. */
export const LIFECYCLE_VALUES = [
  "current",
  "active",
  "superseded",
  "stale",
  "archived",
  "accepted",
] as const
export type Lifecycle = (typeof LIFECYCLE_VALUES)[number]

/**
 * `accepted` appears on architecture decision records, where the ADR vocabulary
 * (proposed/accepted/superseded) is the domain language. It is kept rather than
 * folded into `current` so a rejected or superseded ADR stays distinguishable.
 */

/** Values `maturity` may take; enforced by `docs/contracts/translation-policy.md`. */
export const MATURITY_VALUES = ["draft", "beta", "ga"] as const
export type Maturity = (typeof MATURITY_VALUES)[number]

/**
 * Directories whose documents are published on the website. `archive/`, `operations/`,
 * `plans/`, and `templates/` stay contributor-only: unreleased roadmap, incident and
 * rollback internals, and fill-in records have no business on a public marketing
 * domain. The list is the authority behind the Publishable column in `docs/README.md`.
 */
export const PUBLISHABLE_DIRS = [
  "architecture",
  "contracts",
  "guides",
  "qa",
  "evidence",
  "at-audit-results",
  "releases",
] as const

/** A lifecycle that must not be presented as current product documentation. */
const UNPUBLISHABLE_LIFECYCLE: ReadonlySet<string> = new Set(["archived", "superseded"])

/** Required on every published document except the contributor index files. */
export const REQUIRED_FIELDS = [
  "id",
  "title",
  "doc_type",
  "audience",
  "tags",
  "lifecycle",
  "maturity",
] as const

/** Contributor navigation: published nowhere, so exempt from the `id` requirement. */
export const INDEX_FILES: ReadonlySet<string> = new Set(["docs/README.md", "docs/TOC.md"])

/**
 * How stale a published evidence document may get before it fails the gate.
 *
 * Evidence asserts conformance, and a conformance claim that outlives the run
 * supporting it is worse than no claim. 180 days is the ceiling the nightly lanes can
 * sustain a refresh inside; `verified_at` is the field that moves, so re-running the
 * suite is the only way to buy another 180 days.
 */
export const EVIDENCE_MAX_AGE_DAYS = 180

/** Directories whose documents assert test results and so carry `verified_at`. */
export const EVIDENCE_DIRS: ReadonlySet<string> = new Set(["evidence", "at-audit-results"])

/** Required alongside `verified_at` so a result names the tooling that produced it. */
export const EVIDENCE_REQUIRED_FIELDS = ["verified_at", "tested_with"] as const

/** Frontmatter fields a repo document may declare; anything else is a typo. */
export const KNOWN_FIELDS: ReadonlySet<string> = new Set([
  ...REQUIRED_FIELDS,
  ...EVIDENCE_REQUIRED_FIELDS,
  "date",
  "description",
  "sidebar_label",
  "volatility",
  "authority",
  "version",
  "supersedes",
  "superseded_by",
  "last_updated",
  "source_project",
  "generated",
])

/** `docs/<area>/…` or a deeper namespace like `docs/architecture/decisions/…`. */
export function areaOf(file: string): string | undefined {
  const match = /^docs\/([^/]+)\//.exec(file)
  if (!match || match[1] === undefined) return undefined
  return match[1]
}

/** `docs/guides/migration.md` -> `migration`; the slug published under `/docs/<area>/`. */
export function slugOf(file: string): string {
  const base = file.slice(file.lastIndexOf("/") + 1)
  return base.replace(/\.md$/, "")
}

export function isIndexFile(file: string): boolean {
  return INDEX_FILES.has(file)
}

/** Documents the gate must hold to the published contract. */
export function isPublishable(file: string, lifecycle: Lifecycle | undefined): boolean {
  if (isIndexFile(file)) return false
  const area = areaOf(file)
  if (area === undefined || !PUBLISHABLE_DIRS.includes(area as (typeof PUBLISHABLE_DIRS)[number])) {
    return false
  }
  return lifecycle === undefined || !UNPUBLISHABLE_LIFECYCLE.has(lifecycle)
}

export function isEvidence(file: string): boolean {
  const area = areaOf(file)
  return area !== undefined && EVIDENCE_DIRS.has(area)
}

/** Parse the leading YAML frontmatter block into scalar and list values. */
export function parseFrontmatter(text: string): Record<string, string | string[]> | undefined {
  if (!text.startsWith("---\n")) return undefined
  // Scan line starts for the closing fence. A `indexOf("\\n---")` search also matches a
  // YAML block-sequence item (`- item`), truncating the block and silently dropping
  // every field after the first list.
  const lines = text.slice(4).split("\n")
  const close = lines.findIndex((line) => line === "---" || line === "...")
  if (close < 0) return undefined
  const fields: Record<string, string | string[]> = {}
  let key: string | undefined
  for (const line of lines.slice(0, close)) {
    const scalar = /^([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(.*)$/.exec(line)
    if (scalar && scalar[1] !== undefined) {
      key = scalar[1]
      const raw = scalar[2] ?? ""
      fields[key] = /^\[.*\]$/.test(raw)
        ? raw.slice(1, -1).split(",").map(stripItem)
        : stripQuotes(raw)
      continue
    }
    const item = /^\s*-\s*(.*)$/.exec(line)
    if (item && key !== undefined) {
      const list = Array.isArray(fields[key]) ? (fields[key] as string[]) : []
      list.push(stripItem(item[1] ?? ""))
      fields[key] = list
    }
  }
  return fields
}

function stripQuotes(value: string): string {
  const trimmed = value.trim()
  if (trimmed.length >= 2 && /^["'].*["']$/.test(trimmed)) return trimmed.slice(1, -1)
  return trimmed
}

function stripItem(value: string): string {
  return stripQuotes(value.replace(/\s+#.*$/, ""))
}

export function fieldList(value: string | string[] | undefined): string[] {
  if (value === undefined) return []
  return Array.isArray(value)
    ? value
    : value
        .split(",")
        .map(stripItem)
        .filter((v) => v !== "")
}

/** A `YYYY-MM-DD` frontmatter date, or `undefined` when absent or unparseable. */
export function fieldDate(value: string | string[] | undefined): Date | undefined {
  if (typeof value !== "string") return undefined
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim())
  if (!match) return undefined
  // `Date.UTC` months are 0-based, and the regex guarantees all three groups, so a
  // `?? 0` fallback here silently maps every date to January.
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
  return Number.isNaN(date.getTime()) ? undefined : date
}

export function ageInDays(date: Date, now: Date): number {
  return Math.floor((now.getTime() - date.getTime()) / 86_400_000)
}
