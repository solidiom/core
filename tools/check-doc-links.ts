#!/usr/bin/env tsx
/**
 * GA-DOCS-001: documentation link integrity gate.
 *
 * The repository ships two documentation surfaces with incompatible link
 * rules, and neither was ever validated:
 *
 *   - **Contributor docs** (the `docs` tree + root Markdown) are not
 *     published. No Astro content collection loads anything under `docs`
 *     (see `apps/site/src/content.config.ts`), so their links must be
 *     repository-relative; a site-route link written there resolves to
 *     nothing.
 *   - **Published docs** (the `en`/`es` trees under `apps/site/src/content`,
 *     plus each package's `docs` folder) become site routes. Their links must
 *     be
 *     root-absolute, locale-prefixed, and trailing-slashed, because
 *     `astro.config.ts` sets `trailingSlash: "always"` and
 *     `prefixDefaultLocale: false`.
 *
 * `astro build` validates none of it — it never inspects a Markdown link
 * target, so dead links ship silently. This gate checks both surfaces offline
 * in one pass, against route facts derived from the filesystem.
 *
 * Checks
 *   1. Relative Markdown links in contributor docs resolve on disk.
 *   2. `#anchor` and `file.md#anchor` fragments resolve against heading ids
 *      from `tools/lib/doc-slugs.ts` — the same slugger the renderer uses;
 *      explicit `<a id="…">`/`{#id}` anchors count as targets.
 *   3. Contributor docs contain no site-route links.
 *   4. Published links are root-absolute, carry a trailing slash, and address
 *      a route that exists for their locale.
 *   5. Spanish pages do not link to unprefixed (English) routes: that serves
 *     English under a Spanish URL and breaks `hreflang` alternates.
 *   6. No link targets `/docs/…`. That prefix is not a route; the legacy
 *     `/docs/* → /primitives/:splat` redirect in `public/_redirects` turns it
 *     into a redirect to a 404, which hides the failure.
 *

 *   7. Repo `docs/` frontmatter honours the publish contract in
 *      `docs/README.md`: required fields present, `lifecycle` and `maturity` from the
 *      documented vocabularies, no unknown keys, and published evidence recent enough
 *      (`verified_at` within `EVIDENCE_MAX_AGE_DAYS`) with `tested_with` recorded.
 * External links are skipped by default: CI installs with `--frozen-lockfile`
 * offline and npm/registry rate limiting makes a real probe flaky. `--external`
 * opts in, warn-only, and never fails the gate.
 *
 * Usage
 *   pnpm docs:links                      # source Markdown, exit 1 on errors
 *   pnpm docs:links -- --json            # machine-readable findings
 *   pnpm docs:links -- --external        # + warn-only external probe
 *   pnpm docs:links -- --allowlist FILE  # replace the accepted-hits file
 */
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import {
  EVIDENCE_MAX_AGE_DAYS,
  EVIDENCE_REQUIRED_FIELDS,
  KNOWN_FIELDS,
  LIFECYCLE_VALUES,
  MATURITY_VALUES,
  REQUIRED_FIELDS,
  ageInDays,
  fieldDate,
  fieldList,
  isEvidence,
  isIndexFile,
  isPublishable,
  parseFrontmatter,
} from "./lib/doc-metadata"
import { headingIds } from "./lib/doc-slugs"

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..")

/** Contributor-facing Markdown: links must be repository-relative. */
const CONTRIBUTOR_DIRS = ["docs"]
const CONTRIBUTOR_FILES = ["README.md", "CONTRIBUTING.md", "SECURITY.md"]

/** Published Markdown roots. */
const SITE_CONTENT_ROOT = "apps/site/src/content"
const PAGES_ROOT = "apps/site/src/pages"
const PACKAGES_ROOT = "packages"

/**
 * `[text](target)` / `![alt](target)` plus bare `<http…>`. Matched against
 * fence-and-inline-code-stripped text so sample output never counts as
 * navigation.
 */
const LINK_RE = /!?\[[^\]]*\]\(\s*<?([^)\s>]+)>?[^)]*\)|<(https?:\/\/[^>\s]+)>/g

/** Locales from `astro.config.ts` (`locales: ["en","es"]`). */
const LOCALES = ["en", "es"] as const
export type Locale = (typeof LOCALES)[number]

/** Per-locale URL prefix, mirroring `LOCALE_PREFIXES` in `src/lib/locale.ts`. */
export const LOCALE_PREFIX: Record<Locale, string> = { en: "", es: "/es" }

/** URL prefix → content-collection directory for its dynamic `[slug]` page. */
const SLUG_SEGMENT_TO_DIR: Record<string, string> = {
  guides: "guides",
  blog: "articles",
  changelog: "changelog",
  community: "community",
}

/** Catalog layers whose items address `/catalog/<slug>/` plus optional views. */
const CATALOG_SEGMENTS = ["components", "blocks", "templates", "themes"]

/** Catalog views beyond the overview, per `src/lib/content-catalog.ts`. */
const CATALOG_VIEWS = ["api", "examples", "accessibility"]

/**
 * Catalog layer whose slugs come from package folders rather than the site
 * content tree: `packages/<name>/docs` renders at `/primitives/<name>/`.
 */
const PRIMITIVE_SEGMENT = "primitives"

/**
 * URL segments that expose catalog views (`/<segment>/<slug>/<view>/`). Both
 * layers and the primitive catalog do, so they are listed once here rather
 * than inferred from which collection tree a slug came from.
 */
const VIEW_BEARING_SEGMENTS = [...CATALOG_SEGMENTS, PRIMITIVE_SEGMENT]

export type Surface = "contributor" | "published"
export type Severity = "error" | "warning"

export interface Finding {
  /** POSIX path relative to the repository root. */
  file: string
  line: number
  /** Link target exactly as authored. */
  target: string
  /** Authored source line, trimmed and clipped. */
  context: string
  rule: string
  severity: Severity
  message: string
}

/**
 * Accepted hits: `href="/docs/…"` inside fenced sample output. The fence
 * stripper removes these, so the allowlist exists to make a regression in that
 * stripping surface as a new finding rather than as silence.
 */
export const DEFAULT_ALLOWLIST: ReadonlySet<string> = new Set([
  "apps/site/src/content/en/components/breadcrumb.md|/docs/registry/primitives/breadcrumb",
  "apps/site/src/content/es/components/breadcrumb.md|/docs/registry/primitives/breadcrumb",
])

export interface CheckOptions {
  root?: string
  allowlist?: ReadonlySet<string>
  /** Inject for deterministic age checks in tests. */
  now?: Date
  /** Report only the frontmatter contract; skip link analysis. */
  onlyFrontmatter?: boolean
}

/** Targets the gate never judges (fragments are checked, not skipped). */
function isNonLinkTarget(target: string): boolean {
  return (
    /^(https?:|mailto:|tel:|data:|javascript:|blob:|ftp:)/.test(target) || target.startsWith("//")
  )
}

/**
 * Blanks fenced code blocks and inline code, preserving offsets and line
 * counts so a match index still maps to the authored line.
 */
export function stripCode(text: string): string {
  const blank = (chunk: string) => chunk.replace(/[^\n]/g, " ")
  const out: string[] = []
  let fence: string | null = null
  for (const line of text.split("\n")) {
    const mark = /^\s*(```+|~~~+)/.exec(line)
    const marker = mark?.[1]
    if (fence) {
      if (marker && marker[0] === fence[0] && marker.length >= fence.length) fence = null
      out.push(blank(line))
      continue
    }
    if (marker) {
      fence = marker
      out.push(blank(line))
      continue
    }
    out.push(line.replace(/`[^`\n]*`/g, blank))
  }
  return out.join("\n")
}

/** Splits a link target into path and fragment. */
export function splitTarget(target: string): { path: string; fragment: string } {
  const hash = target.indexOf("#")
  return hash === -1
    ? { path: target, fragment: "" }
    : { path: target.slice(0, hash), fragment: target.slice(hash + 1) }
}

/** POSIX path relative to the repository root. */
function repoPath(root: string, abs: string): string {
  return relative(root, abs).split("\\").join("/")
}

function baseName(file: string): string {
  const base = file.split("/").pop() ?? file
  return base.replace(/\.mdx?$/, "")
}

function listMarkdown(dir: string): string[] {
  if (!existsSync(dir)) return []
  const found: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) found.push(...listMarkdown(full))
    else if (/\.mdx?$/.test(entry.name)) found.push(full)
  }
  return found
}

export interface DocSource {
  file: string
  surface: Surface
  locale?: Locale
  text: string
}

/** Every Markdown file this gate owns. */
export function collectMarkdown(root: string): DocSource[] {
  const sources: DocSource[] = []
  const add = (abs: string, surface: Surface, locale?: Locale) =>
    sources.push({
      file: repoPath(root, abs),
      surface,
      locale,
      text: readFileSync(abs, "utf8"),
    })

  for (const dir of CONTRIBUTOR_DIRS)
    for (const file of listMarkdown(join(root, dir))) add(file, "contributor")
  for (const file of CONTRIBUTOR_FILES) {
    const abs = join(root, file)
    if (existsSync(abs)) add(abs, "contributor")
  }
  for (const locale of LOCALES) {
    for (const file of listMarkdown(join(root, SITE_CONTENT_ROOT, locale)))
      add(file, "published", locale)
  }
  const packagesDir = join(root, PACKAGES_ROOT)
  if (existsSync(packagesDir)) {
    for (const entry of readdirSync(packagesDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      for (const file of listMarkdown(join(packagesDir, entry.name, "docs"))) {
        add(file, "published", "en")
      }
    }
  }
  return sources
}

/** Locale of a published file, from its content path. */
export function localeOf(file: string): Locale | undefined {
  if (!file.startsWith(`${SITE_CONTENT_ROOT}/`)) return undefined
  const [head] = file.slice(SITE_CONTENT_ROOT.length + 1).split("/")
  return head && (LOCALES as readonly string[]).includes(head) ? (head as Locale) : "en"
}

/**
 * Routes that exist, derived from `src/pages` and the content collections.
 *
 * Astro emits a route per page file and, for a dynamic `[slug]` page, one per
 * collection entry. Enumerating slugs per locale is what catches the common
 * authoring mistake of leaving a locale prefix off a Spanish link: the route
 * exists, just not under that locale.
 */
export interface RouteIndex {
  /** Slug-bearing route prefixes mapped to their per-locale slugs. */
  slugs: Record<string, Record<Locale, ReadonlySet<string>>>
  /** Static, hand-written routes per locale, trailing-slashed. */
  staticRoutes: Record<Locale, ReadonlySet<string>>
}

/**
 * Routes under one locale's `src/pages` directory, as locale-relative paths.
 *
 * Astro's rule is directory-shaped, so the scan is too: a page file is a
 * static route (`index.astro` collapses to its directory), `[slug].astro` or
 * `[name]/[view].astro` addresses content by slug, and the directory holding
 * either becomes a slug-bearing prefix. Callers prepend the locale prefix.
 * Underscore-prefixed files are private to the router and emit nothing.
 *
 * `skip` names directories that belong to another locale. This site keeps the
 * Spanish tree at `src/pages/es/`, i.e. *inside* the English root, and Astro
 * resolves that directory to the `/es` prefix rather than to an `/es/...`
 * route — so scanning it while collecting English routes would invent routes
 * that do not exist.
 */
function scanPages(
  pagesDir: string,
  skip: readonly string[] = [],
): { staticRoutes: string[]; slugPrefixes: string[] } {
  const staticRoutes = new Set<string>()
  const slugPrefixes = new Set<string>()
  if (!existsSync(pagesDir)) return { staticRoutes: [], slugPrefixes: [] }

  const asRoute = (segments: string[]) =>
    staticRoutes.add(segments.length === 0 ? "/" : `/${segments.join("/")}/`)

  const walk = (dir: string, trail: string[]) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!skip.includes(entry.name)) walk(join(dir, entry.name), [...trail, entry.name])
        continue
      }
      if (!entry.name.endsWith(".astro") || entry.name.startsWith("_")) continue
      if (!entry.name.includes("[")) {
        const name = entry.name.replace(/\.astro$/, "")
        asRoute(name === "index" ? trail : [...trail, name])
        continue
      }
      // A `[param]` file, or any page inside a `[param]` directory, makes the
      // enclosing path slug-addressed rather than a single static route.
      slugPrefixes.add(`/${trail.join("/")}/`)
      asRoute(trail)
    }
  }
  walk(pagesDir, [])
  return { staticRoutes: [...staticRoutes], slugPrefixes: [...slugPrefixes] }
}

/** Top-level Markdown of a collection directory, as slug names. */
function collectionSlugs(root: string, locale: Locale, dir: string): Set<string> {
  const base = join(root, SITE_CONTENT_ROOT, locale, dir)
  if (!existsSync(base)) return new Set()
  return new Set(
    readdirSync(base, { withFileTypes: true }).flatMap((entry) =>
      entry.isFile() && /\.mdx?$/.test(entry.name) ? [baseName(entry.name)] : [],
    ),
  )
}

/** Primitive slugs: every package that ships a `docs` folder. */
function primitiveNames(root: string): Set<string> {
  const names = new Set<string>()
  const packagesDir = join(root, PACKAGES_ROOT)
  if (!existsSync(packagesDir)) return names
  for (const entry of readdirSync(packagesDir, { withFileTypes: true })) {
    if (entry.isDirectory() && existsSync(join(packagesDir, entry.name, "docs"))) {
      names.add(entry.name)
    }
  }
  return names
}

/**
 * Page directory for a locale, and the sibling directories to skip.
 *
 * English is rooted at `src/pages` and Spanish at `src/pages/es`, so the
 * English scan has to skip every other locale's directory: Astro treats `es`
 * as the locale prefix, not as an `/es/...` route.
 */
function localePages(root: string, locale: Locale): [string, string[]] {
  const otherLocales = LOCALES.filter((other) => other !== locale && other !== "en")
  return locale === "en"
    ? [join(root, PAGES_ROOT), otherLocales]
    : [join(root, PAGES_ROOT, locale), []]
}

/**
 * Segments that address content by slug: the content collections plus any page
 * directory backed by a `[slug]`/`[name]` route.
 *
 * Prefixes are read relative to the locale's own pages directory, so the `es`
 * of `/es/guides/` never becomes a segment of its own — it is the locale
 * prefix, already accounted for by the directory it was scanned from.
 */
function slugSegmentNames(root: string): Set<string> {
  const segments = new Set<string>([
    ...Object.keys(SLUG_SEGMENT_TO_DIR),
    ...CATALOG_SEGMENTS,
    PRIMITIVE_SEGMENT,
  ])
  for (const locale of LOCALES) {
    const [pagesDir, skip] = localePages(root, locale)
    for (const prefix of scanPages(pagesDir, skip).slugPrefixes) {
      const [head] = prefix.split("/").filter(Boolean)
      if (head) segments.add(head)
    }
  }
  return segments
}

export function buildRouteIndex(root: string): RouteIndex {
  const slugs: RouteIndex["slugs"] = {}
  const staticRoutes = { en: new Set<string>(), es: new Set<string>() } as Record<
    Locale,
    Set<string>
  >
  const primitives = primitiveNames(root)

  for (const segment of slugSegmentNames(root)) {
    const perLocale = {} as Record<Locale, Set<string>>
    for (const locale of LOCALES) {
      perLocale[locale] =
        segment === PRIMITIVE_SEGMENT
          ? primitives
          : collectionSlugs(root, locale, SLUG_SEGMENT_TO_DIR[segment] ?? segment)
    }
    slugs[segment] = perLocale
  }

  for (const locale of LOCALES) {
    const prefix = LOCALE_PREFIX[locale]
    const [pagesDir, skip] = localePages(root, locale)
    for (const route of scanPages(pagesDir, skip).staticRoutes) {
      staticRoutes[locale].add(`${prefix}${route}`)
    }
    staticRoutes[locale].add(`${prefix}/`)
  }
  return { slugs, staticRoutes }
}

/**
 * Whether a trailing-slashed, root-absolute path addresses a live route for a
 * locale.
 *
 * The locale prefix belongs to the URL, not to the page: `/privacy/` is an
 * English route and never a Spanish one, so a path must carry exactly the
 * prefix of the locale linking to it. That asymmetry is the defect class this
 * check exists for — the Spanish site links English routes throughout.
 *
 * A concrete page file always wins: `pages/blog/contributing.astro` is a real
 * route even though `pages/blog/[slug]` makes `blog` a slug-addressed
 * directory, so a sibling page in such a directory is not a content slug.
 */
export function routeExists(path: string, locale: Locale, index: RouteIndex): boolean {
  const prefix = LOCALE_PREFIX[locale]
  // Anchored at a path boundary so `/enterprise/` never loses a leading `/es`.
  if (prefix && !path.startsWith(`${prefix}/`)) return false
  if (index.staticRoutes[locale].has(path)) return true

  const suffix = path.slice(prefix.length)
  if (prefix && suffix !== "" && !suffix.startsWith("/")) return false
  const [head, ...tail] = suffix.split("/").filter(Boolean)
  if (head === undefined) return false

  const names = index.slugs[head]
  if (!names) return false
  const [slug, view] = tail
  if (!slug || !names[locale]?.has(slug)) return false
  if (tail.length === 1) return true
  return (
    tail.length === 2 &&
    !!view &&
    VIEW_BEARING_SEGMENTS.includes(head) &&
    CATALOG_VIEWS.includes(view)
  )
}

/**
 * The frontmatter contract for repo `docs/` — the rules behind the tables in
 * `docs/README.md`. A document the website publishes must declare enough metadata
 * for the route, the locale gate, and (for evidence) the currency ceiling, because a
 * published page whose supporting run is undated or ancient is a live conformance
 * claim nothing backs.
 */
export function checkDocMetadata(source: DocSource, now: Date = new Date()): Finding[] {
  const findings: Finding[] = []
  const report = (rule: string, message: string, severity: Severity = "error"): void => {
    findings.push({
      file: source.file,
      line: 1,
      target: "",
      context: source.text.split("\n")[0]?.slice(0, 100) ?? "",
      rule,
      severity,
      message,
    })
  }

  // Only contributor-surface repo docs are governed by this contract. Site content —
  // both apps/site/src/content and each package's docs folder — is validated against
  // its zod schema in content.config.ts by `astro check`, and uses a different
  // frontmatter vocabulary (`maturity` there means the same, `lifecycle` does not exist).
  if (source.surface !== "contributor") return findings
  // Root README/CONTRIBUTING/SECURITY are contributor surface too, but they are repo
  // entry points: never published, and never written with docs/ frontmatter.
  if (!source.file.startsWith("docs/")) return findings

  const fields = parseFrontmatter(source.text)
  if (!fields) {
    report("missing-frontmatter", "authored document has no YAML frontmatter block")
    return findings
  }

  for (const key of Object.keys(fields)) {
    if (!KNOWN_FIELDS.has(key))
      report("unknown-frontmatter-field", `"${key}" is not a documented field`)
  }

  const lifecycle = typeof fields.lifecycle === "string" ? fields.lifecycle : undefined
  if (lifecycle !== undefined && !LIFECYCLE_VALUES.includes(lifecycle as never)) {
    report("unknown-lifecycle", `"${lifecycle}" is not one of: ${LIFECYCLE_VALUES.join(", ")}`)
  }
  const maturity = typeof fields.maturity === "string" ? fields.maturity : undefined
  if (maturity !== undefined && !MATURITY_VALUES.includes(maturity as never)) {
    report("unknown-maturity", `"${maturity}" is not one of: ${MATURITY_VALUES.join(", ")}`)
  }

  // Contributor navigation is exempt from the whole contract, not just from `id`.
  if (isIndexFile(source.file)) return findings

  const published = isPublishable(source.file, lifecycle as never)

  // Every authored doc declares identity and type; only published docs declare
  // audience and tags, which exist to route a public reader.
  const required = published
    ? [...REQUIRED_FIELDS]
    : REQUIRED_FIELDS.filter((key) => key !== "id" && key !== "audience" && key !== "tags")

  for (const key of required) {
    const value = fields[key]
    const empty =
      value === undefined ||
      value === "" ||
      (Array.isArray(value) && value.filter((v) => v !== "").length === 0)
    if (empty) {
      report("missing-required-field", `"${key}" is required`)
    }
  }

  if (!published || !isEvidence(source.file)) return findings

  for (const key of EVIDENCE_REQUIRED_FIELDS) {
    if (fields[key] === undefined || fields[key] === "") {
      report(
        "missing-evidence-date",
        `"${key}" is required: published evidence must name when it was verified and against what`,
      )
    }
  }
  // `verified_at` alone decides currency. Falling back to `date` would let an authored
  // date masquerade as a re-verification and silently reset the clock.
  const verifiedAt = fieldDate(fields.verified_at)
  if (verifiedAt) {
    const age = ageInDays(verifiedAt, now)
    if (age > EVIDENCE_MAX_AGE_DAYS) {
      report(
        "stale-evidence",
        `verified ${age} days ago, past the ${EVIDENCE_MAX_AGE_DAYS}-day ceiling; re-run the suite and update verified_at`,
      )
    }
  } else {
    report("missing-evidence-date", "verified_at is not a YYYY-MM-DD date")
  }

  return findings
}

export function checkMarkdown(
  sources: readonly DocSource[],
  options: CheckOptions = {},
): Finding[] {
  const root = options.root ?? ROOT
  const allowlist = options.allowlist ?? DEFAULT_ALLOWLIST
  const index = options.onlyFrontmatter ? undefined : buildRouteIndex(root)
  const findings: Finding[] = []

  const texts = new Map(sources.map((source) => [source.file, source.text]))
  const idCache = new Map<string, Set<string>>()
  const idsOf = (file: string): Set<string> => {
    const cached = idCache.get(file)
    if (cached) return cached
    const ids = headingIds(texts.get(file) ?? "")
    idCache.set(file, ids)
    return ids
  }

  const now = options.now ?? new Date()

  for (const source of sources) {
    const stripped = stripCode(source.text)
    const authored = source.text.split("\n")
    const locale = source.locale ?? localeOf(source.file) ?? "en"

    findings.push(...checkDocMetadata(source, now))
    if (options.onlyFrontmatter || !index) continue
    for (const match of stripped.matchAll(LINK_RE)) {
      const raw = match[1] ?? match[2]
      if (!raw || isNonLinkTarget(raw)) continue
      if (allowlist.has(`${source.file}|${raw}`)) continue

      const offset = match.index ?? 0
      const line = stripped.slice(0, offset).split("\n").length
      const context = (authored[line - 1] ?? "").trim().slice(0, 100)
      const { path, fragment } = splitTarget(raw)
      const report = (rule: string, message: string, severity: Severity = "error") =>
        findings.push({
          file: source.file,
          line,
          target: raw,
          context,
          rule,
          severity,
          message,
        })

      const checkFragment = (targetFile: string) => {
        if (!fragment || !texts.has(targetFile)) return
        if (!idsOf(targetFile).has(fragment)) {
          report("broken-anchor", `no heading or anchor id "${fragment}" in ${targetFile}`)
        }
      }

      if (source.surface === "contributor") {
        if (path.startsWith("/")) {
          report(
            "site-route-in-contributor-doc",
            path.startsWith("/docs/")
              ? `"${path}" is not a route, and contributor docs are not published; link a repository path`
              : "contributor docs are not published; link a repository path instead of a site route",
          )
          continue
        }
        if (path === "") {
          checkFragment(source.file)
          continue
        }
        const abs = resolve(root, dirname(source.file), path)
        if (!existsSync(abs)) {
          report("broken-relative-link", `no such file: ${path}`)
          continue
        }
        if (fragment && /\.mdx?$/.test(path)) checkFragment(repoPath(root, abs))
        continue
      }

      if (!path.startsWith("/")) {
        if (path === "") {
          checkFragment(source.file)
          continue
        }
        report(
          "relative-published-link",
          "published docs must link by site route, not by relative path",
        )
        continue
      }
      if (path.startsWith("/docs/") || path.startsWith("/es/docs/")) {
        report("legacy-docs-route", `"${path}" is not a route; /docs/* redirects to a 404`)
        continue
      }
      if (!path.endsWith("/")) {
        report("missing-trailing-slash", 'trailingSlash is "always"; a link needs a trailing "/"')
      }
      if (locale === "es" && !path.startsWith("/es/")) {
        report("locale-mismatch", "Spanish page links to an unprefixed English route")
        continue
      }
      if (locale === "en" && path.startsWith("/es/")) {
        report("locale-mismatch", "English page links to a Spanish route")
        continue
      }
      const normalized = path.endsWith("/") ? path : `${path}/`
      if (!routeExists(normalized, locale, index)) {
        report("unknown-route", `"${normalized}" matches no route for locale "${locale}"`)
      }
    }
  }

  return findings.sort(
    (a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.rule.localeCompare(b.rule),
  )
}

/** Warn-only external probe. Failures never fail the gate. */
export async function probeExternal(
  sources: readonly DocSource[],
  fetchImpl: typeof fetch = fetch,
): Promise<Finding[]> {
  const urls = new Set<string>()
  for (const source of sources) {
    for (const match of stripCode(source.text).matchAll(LINK_RE)) {
      const raw = match[1] ?? match[2]
      if (!raw || !/^https?:\/\//.test(raw)) continue
      urls.add(raw.split("#")[0] ?? raw)
    }
  }
  const warnings: Finding[] = []
  await Promise.all(
    [...urls].sort().map(async (url) => {
      const finding = (message: string) => ({
        file: "(external)",
        line: 0,
        target: url,
        context: "",
        rule: "external-unreachable",
        severity: "warning" as const,
        message,
      })
      try {
        const response = await fetchImpl(url, {
          method: "HEAD",
          redirect: "follow",
          signal: AbortSignal.timeout(10_000),
          headers: { "user-agent": "solidiom-docs-link-gate" },
        })
        if (response.status >= 400) warnings.push(finding(`HTTP ${response.status}`))
      } catch (error) {
        warnings.push(finding(error instanceof Error ? error.message : String(error)))
      }
    }),
  )
  return warnings
}

export function format(findings: readonly Finding[]): string {
  if (findings.length === 0) return "docs links: no findings"
  const lines = findings.map(
    (f) =>
      `${f.severity === "error" ? "error" : "warn "} ${f.file}:${f.line} [${f.rule}] ${f.target}\n       ${f.message}`,
  )
  const errors = findings.filter((f) => f.severity === "error").length
  lines.push(
    `\n${errors} error(s), ${findings.length - errors} warning(s) in ${new Set(findings.map((f) => f.file)).size} file(s)`,
  )
  return lines.join("\n")
}

/** Rule → count, for baseline diffs. */
export function summarize(findings: readonly Finding[]): Record<string, number> {
  const totals: Record<string, number> = {}
  for (const finding of findings) totals[finding.rule] = (totals[finding.rule] ?? 0) + 1
  return totals
}

export function hasErrors(findings: readonly Finding[]): boolean {
  return findings.some((f) => f.severity === "error")
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  const argv = process.argv.slice(2)
  // Parsed as a flag-with-value: reading `argv[indexOf("--allowlist") + 1]`
  // unconditionally would pick up the *next flag* when the flag is absent.
  const onlyFrontmatter = argv.includes("--only-frontmatter")
  const allowlistIndex = argv.indexOf("--allowlist")
  const allowlistPath = allowlistIndex >= 0 ? argv[allowlistIndex + 1] : undefined
  const allowlist: ReadonlySet<string> = allowlistPath
    ? new Set(
        readFileSync(resolve(process.cwd(), allowlistPath), "utf8")
          .split("\n")
          .map((line) => line.trim())
          .filter((line) => line && !line.startsWith("#")),
      )
    : DEFAULT_ALLOWLIST

  const sources = collectMarkdown(ROOT)
  let findings = checkMarkdown(sources, { root: ROOT, allowlist, onlyFrontmatter })
  if (argv.includes("--external")) {
    findings = [...findings, ...(await probeExternal(sources))]
  }
  if (argv.includes("--json")) {
    process.stdout.write(
      JSON.stringify(
        { filesChecked: sources.length, summary: summarize(findings), findings },
        null,
        2,
      ) + "\n",
    )
  } else {
    process.stdout.write(`${format(findings)}\n(${sources.length} files checked)\n`)
  }
  process.exitCode = hasErrors(findings) ? 1 : 0
}
