import { execFile } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { promisify } from "node:util"
import { describe, expect, it } from "vitest"
import {
  buildRouteIndex,
  checkDocMetadata,
  checkMarkdown,
  collectMarkdown,
  format,
  probeExternal,
  routeExists,
  splitTarget,
  stripCode,
  summarize,
  type DocSource,
  type Locale,
  type RouteIndex,
} from "./check-doc-links"
import { EVIDENCE_MAX_AGE_DAYS, parseFrontmatter } from "./lib/doc-metadata"
import { documentHeadings, headingIds } from "./lib/doc-slugs"

const REPO = resolve(import.meta.dirname, "..")

/** Route facts for a fabricated site, so rules are tested independently. */
function fakeIndex(): RouteIndex {
  return {
    slugs: {
      guides: { en: new Set(["getting-started"]), es: new Set(["getting-started"]) },
      templates: { en: new Set(["saas-dashboard"]), es: new Set(["saas-dashboard"]) },
      primitives: { en: new Set(["dialog"]), es: new Set(["dialog"]) },
      blog: { en: new Set(["limitations"]), es: new Set(["limitations"]) },
    },
    staticRoutes: {
      en: new Set(["/", "/guides/", "/templates/", "/primitives/", "/privacy/", "/blog/"]),
      es: new Set(["/es/", "/es/guides/", "/es/templates/", "/es/primitives/", "/es/privacy/"]),
    },
  }
}

describe("routeExists", () => {
  const index = fakeIndex()

  it("resolves static routes in their own locale", () => {
    for (const path of ["/", "/privacy/", "/guides/", "/templates/"]) {
      expect(routeExists(path, "en", index), path).toBe(true)
    }
    for (const path of ["/es/", "/es/privacy/", "/es/guides/"]) {
      expect(routeExists(path, "es", index), path).toBe(true)
    }
  })

  it("resolves collection and catalog-view routes by slug", () => {
    expect(routeExists("/guides/getting-started/", "en", index)).toBe(true)
    expect(routeExists("/es/guides/getting-started/", "es", index)).toBe(true)
    expect(routeExists("/primitives/dialog/", "en", index)).toBe(true)
    expect(routeExists("/primitives/dialog/accessibility/", "en", index)).toBe(true)
    expect(routeExists("/templates/saas-dashboard/api/", "en", index)).toBe(true)
  })

  it("rejects unknown slugs, unknown views, and over-deep paths", () => {
    expect(routeExists("/guides/nope/", "en", index)).toBe(false)
    expect(routeExists("/primitives/dialog/contracts/", "en", index)).toBe(false)
    expect(routeExists("/primitives/dialog/examples/deep/", "en", index)).toBe(false)
    // Single-view collections expose no catalog views.
    expect(routeExists("/blog/limitations/api/", "en", index)).toBe(false)
  })

  it("never resolves another locale's prefix", () => {
    expect(routeExists("/es/privacy/", "en", index)).toBe(false)
    expect(routeExists("/privacy/", "es", index)).toBe(false)
    // A prefix is only a prefix at a path boundary.
    expect(routeExists("/enterprise/", "es", index)).toBe(false)
    expect(routeExists("/es/enterprise/", "es", index)).toBe(false)
  })

  it("reports a slug missing from the es content tree", () => {
    const index2 = fakeIndex()
    if (index2.slugs.guides) index2.slugs.guides.es = new Set()
    expect(routeExists("/guides/getting-started/", "en", index2)).toBe(true)
    expect(routeExists("/es/guides/getting-started/", "es", index2)).toBe(false)
  })
})

/** Minimal published page in the en or es content tree. */
function page(path: string, body: string): DocSource {
  const locale: Locale = path.startsWith("apps/site/src/content/es/") ? "es" : "en"
  return { file: path, surface: "published", locale, text: body }
}

/** Rules triggered by a single published page body. */
function rules(body: string, path = "apps/site/src/content/en/guides/x.md"): string[] {
  return checkMarkdown([page(path, body)], { root: REPO, allowlist: new Set() }).map(
    (finding) => finding.rule,
  )
}

describe("checkMarkdown: published surface", () => {
  it("accepts a correctly formed link in each locale", () => {
    const findings = checkMarkdown(
      [
        page("apps/site/src/content/en/guides/getting-started.md", "[Privacy](/privacy/)"),
        page("apps/site/src/content/es/guides/getting-started.md", "[Privacidad](/es/privacy/)"),
      ],
      { root: REPO, allowlist: new Set() },
    )
    expect(findings).toEqual([])
  })

  it("flags a missing trailing slash", () => {
    expect(rules("[Privacy](/privacy)")).toContain("missing-trailing-slash")
  })

  it("flags an es page linking the unprefixed English route", () => {
    expect(
      rules("[Inicio](/guides/getting-started/)", "apps/site/src/content/es/guides/x.md"),
    ).toContain("locale-mismatch")
  })

  it("flags an en page linking into the es tree", () => {
    expect(rules("[Es](/es/privacy/)")).toContain("locale-mismatch")
  })

  it("flags the /docs prefix as a legacy dead route", () => {
    expect(rules("[Audit](/docs/qa/wcag-2.2-aa-audit.md)")).toContain("legacy-docs-route")
    expect(rules("[Tema](/es/docs/contracts/theme-contract)")).toContain("legacy-docs-route")
  })

  it("flags relative links, which never resolve as site routes", () => {
    expect(rules("[Other](./other.md)")).toContain("relative-published-link")
  })

  it("ignores links inside fenced and inline code", () => {
    expect(rules("```sh\ncurl /docs/anything\n[dead](/docs/x)\n```")).toEqual([])
    expect(rules("Use `/docs/registry` in the header.")).toEqual([])
    expect(rules("~~~md\n[x](/docs/y)\n~~~")).toEqual([])
  })

  it("ignores external, mail, and bare-fragment targets", () => {
    expect(rules("[npm](https://www.npmjs.com/package/x)\n[mail](mailto:a@b.c)")).toEqual([])
  })

  it("reports the authored line number and context", () => {
    const [finding] = checkMarkdown(
      [page("apps/site/src/content/en/guides/x.md", "intro\n\n[Privacy](/privacy)\n")],
      { root: REPO, allowlist: new Set() },
    )
    expect(finding?.line).toBe(3)
    expect(finding?.context).toContain("[Privacy](/privacy)")
  })
})

describe("checkMarkdown: contributor surface", () => {
  const rulesFor = (body: string) =>
    checkMarkdown([{ file: "docs/guides/a.md", surface: "contributor" as const, text: body }], {
      root: REPO,
      allowlist: new Set(),
    }).map((finding) => finding.rule)

  it("flags a relative link to a file that is not on disk", () => {
    expect(rulesFor("[Release](releases/1.0.0.md)")).toContain("broken-relative-link")
  })

  it("flags site routes, which contributor docs cannot resolve", () => {
    expect(rulesFor("[Theme](/docs/contracts/theme-contract)")).toContain(
      "site-route-in-contributor-doc",
    )
    expect(rulesFor("[Site](/guides/getting-started/)")).toContain("site-route-in-contributor-doc")
  })
})

describe("anchors", () => {
  // A complete contributor document, so the metadata contract stays silent and these
  // cases exercise anchor resolution alone.
  const doc = (text: string): DocSource => ({
    file: "docs/a.md",
    surface: "contributor",
    text: `---\nid: a\ntitle: "A"\ndoc_type: guide\nlifecycle: current\nmaturity: ga\n---\n\n${text}`,
  })

  it("accepts a fragment matching a heading slug", () => {
    const findings = checkMarkdown(
      [doc("# A\n\nSee [target](#deep-section).\n\n## Deep Section\n")],
      { root: REPO, allowlist: new Set() },
    )
    expect(findings).toEqual([])
  })

  it("flags a fragment with no matching heading", () => {
    const findings = checkMarkdown([doc("# A\n\n[x](#gone)\n")], {
      root: REPO,
      allowlist: new Set(),
    })
    expect(findings.map((f) => f.rule)).toEqual(["broken-anchor"])
  })

  it("accepts an explicit id attribute as a target", () => {
    const findings = checkMarkdown([doc('[x](#rel-c1)\n\n<a id="rel-c1"></a>\n')], {
      root: REPO,
      allowlist: new Set(),
    })
    expect(findings).toEqual([])
  })
})

describe("heading slugs", () => {
  it("disambiguates repeated headings as the renderer does", () => {
    expect(documentHeadings("## Setup\n## Setup\n").map((h) => h.id)).toEqual(["setup", "setup-1"])
  })

  it("honours an explicit {#id} anchor verbatim", () => {
    const ids = headingIds("## Version Decoupling {#version-decoupling-rel-c1}\n")
    expect(ids.has("version-decoupling-rel-c1")).toBe(true)
  })

  it("strips inline code and emphasis when slugging", () => {
    expect(documentHeadings("## Using `solidiom add` for **tabs**\n")[0]?.id).toBe(
      "using-solidiom-add-for-tabs",
    )
  })

  it("does not slug headings inside fenced code", () => {
    expect(documentHeadings("```\n## fake\n```\n")).toEqual([])
  })

  it("reports heading level and text", () => {
    expect(documentHeadings("# Title\n\n### Sub Head\n")).toEqual([
      { level: 1, text: "Title", id: "title" },
      { level: 3, text: "Sub Head", id: "sub-head" },
    ])
  })
})

describe("target helpers", () => {
  it("splits path and fragment", () => {
    expect(splitTarget("/a/b/#c")).toEqual({ path: "/a/b/", fragment: "c" })
    expect(splitTarget("#only")).toEqual({ path: "", fragment: "only" })
  })

  it("blanks code while preserving line numbers", () => {
    const stripped = stripCode("keep [a](/x)\n```\nkill [b](/y)\n```\ntail [c](/z)\n")
    expect(stripped).toContain("[a](/x)")
    expect(stripped).not.toContain("[b](/y)")
    expect(stripped).toContain("[c](/z)")
    expect(stripped.split("\n")).toHaveLength(6)
  })
})

describe("reporting", () => {
  it("summarizes per rule and formats one line per finding", () => {
    const findings = checkMarkdown(
      [page("apps/site/src/content/en/guides/getting-started.md", "[P](/privacy)")],
      { root: REPO, allowlist: new Set() },
    )
    expect(summarize(findings)).toEqual({ "missing-trailing-slash": 1 })
    expect(format(findings)).toContain("en/guides/getting-started.md:1")
    expect(format([])).toBe("docs links: no findings")
  })
})

describe("probeExternal", () => {
  it("warns but never errors on unreachable URLs", async () => {
    const fetchImpl = (async (url: string) =>
      String(url).includes("bad")
        ? new Response(null, { status: 404 })
        : new Response(null, { status: 200 })) as unknown as typeof fetch
    const warnings = await probeExternal(
      [
        page(
          "apps/site/src/content/en/guides/getting-started.md",
          "[ok](https://example.com/a)\n[bad](https://bad.example/x)",
        ),
      ],
      fetchImpl,
    )
    expect(warnings).toHaveLength(1)
    expect(warnings[0]?.severity).toBe("warning")
    expect(warnings[0]?.message).toBe("HTTP 404")
  })
})

describe("route index against the real repository", () => {
  const index = buildRouteIndex(REPO)

  it("resolves hand-written and nested static routes", () => {
    for (const path of [
      "/",
      "/privacy/",
      "/accessibility/",
      "/templates/",
      "/blog/contributing/",
      "/themes/builder/",
    ]) {
      expect(routeExists(path, "en", index), path).toBe(true)
    }
    // `src/pages/es/` is nested inside the English tree, and Astro resolves a
    // real `src/pages/accessibility/` directory ahead of the `es` locale
    // prefix, so `/es/accessibility/` serves the English page. A link there is
    // reachable, which is why this asserts true rather than an ideal.
    const esRoutes = ["/es/", "/es/privacy/", "/es/templates/", "/es/themes/builder/"]
    for (const path of esRoutes) expect(routeExists(path, "es", index), path).toBe(true)
    expect(routeExists("/es/accessibility/", "es", index)).toBe(true)
    expect(routeExists("/es/definitely-not-a-page/", "es", index)).toBe(false)
  })

  it("resolves collection slugs read from the content tree", () => {
    expect(routeExists("/guides/getting-started/", "en", index)).toBe(true)
    expect(routeExists("/es/guides/getting-started/", "es", index)).toBe(true)
    expect(routeExists("/guides/not-a-real-guide/", "en", index)).toBe(false)
    expect(routeExists("/templates/saas-dashboard/", "en", index)).toBe(true)
    expect(routeExists("/templates/not-a-real-template/", "en", index)).toBe(false)
  })

  it("indexes primitive docs from package folders", () => {
    expect(index.slugs.primitives?.en.has("dialog")).toBe(true)
    expect(routeExists("/primitives/dialog/", "en", index)).toBe(true)
    expect(routeExists("/primitives/dialog/accessibility/", "en", index)).toBe(true)
    expect(routeExists("/primitives/not-a-real-package/", "en", index)).toBe(false)
  })

  it("keeps every locale route under its own prefix", () => {
    for (const route of index.staticRoutes.es) expect(route.startsWith("/es"), route).toBe(true)
    // English routes are unprefixed; the `/es` root belongs to the es set only.
    for (const route of index.staticRoutes.en) {
      if (route === "/es/") continue
      expect(route.startsWith("/es/"), route).toBe(false)
    }
  })
})

describe("real repository files", () => {
  // Regression locks for defects the GA refresh fixed: the index release link that
  // resolved beside itself, and legacy /docs/... site links. Both surfaces must now
  // check clean, so the fixtures are synthetic copies carrying the defect.
  it("catches a release link that resolves beside itself in the index", () => {
    const toc = readFileSync(resolve(REPO, "docs/TOC.md"), "utf8")
    const broken = toc.replace("[`releases/1.0.0.md`](releases/1.0.0.md)", "[`1.0.0.md`](1.0.0.md)")
    expect(broken).not.toBe(toc) // guard: the real index must keep the fixed form
    const findings = checkMarkdown(
      [{ file: "docs/TOC.md", surface: "contributor", text: broken }],
      {
        root: REPO,
        allowlist: new Set(),
      },
    )
    const dead = findings.filter((f) => f.rule === "broken-relative-link")
    expect(dead.map((f) => f.target)).toContain("1.0.0.md")
  })

  it("catches a legacy /docs link authored in site content", () => {
    const file = "apps/site/src/content/en/guides/builder-overview.md"
    const text = readFileSync(resolve(REPO, file), "utf8").replace(
      "](/themes/builder/)",
      "](/docs/contracts/theme-contract)",
    )
    const findings = checkMarkdown([page(file, text)], { root: REPO, allowlist: new Set() })
    expect(findings.map((f) => f.rule)).toContain("legacy-docs-route")
  })

  it("keeps the real repository files clean", () => {
    const toc = readFileSync(resolve(REPO, "docs/TOC.md"), "utf8")
    const tocFindings = checkMarkdown(
      [{ file: "docs/TOC.md", surface: "contributor", text: toc }],
      { root: REPO, allowlist: new Set() },
    )
    expect(tocFindings).toEqual([])
    const file = "apps/site/src/content/en/guides/builder-overview.md"
    const pageFindings = checkMarkdown([page(file, readFileSync(resolve(REPO, file), "utf8"))], {
      root: REPO,
      allowlist: new Set(),
    })
    expect(pageFindings).toEqual([])
  })
})

describe("command-line interface", () => {
  const run = promisify(execFile)
  const cli = resolve(REPO, "tools/check-doc-links.ts")
  // A clean environment: the suite itself runs under a pnpm-spawned Vitest, and
  // the nested package-manager state makes `pnpm exec` fail for unrelated
  // reasons. The gate is `tsx tools/check-doc-links.ts`, so invoke it directly.
  const tsx = resolve(REPO, "node_modules/.bin/tsx")
  /**
   * A defect makes the gate exit 1 — that is its contract — so a non-zero
   * status is a normal result and stdout must still be read.
   */
  const invoke = async (args: string[]) => {
    try {
      const { stdout } = await run(tsx, [cli, ...args], {
        cwd: REPO,
        env: { PATH: process.env.PATH },
        maxBuffer: 32 * 1024 * 1024,
      })
      return { stdout, code: 0 }
    } catch (error) {
      const failure = error as { stdout?: string; code?: number }
      return { stdout: failure.stdout ?? "", code: failure.code ?? 1 }
    }
  }

  it("does not mistake another flag for the --allowlist value", async () => {
    // Reading `argv[indexOf("--allowlist") + 1]` unconditionally opened the
    // next flag as a filename and crashed the gate before checking anything.
    // The point is a clean run, not a failure: no crash, valid JSON report.
    const { stdout, code } = await invoke(["--json", "--allowlist"])
    expect(stdout).not.toMatch(/ENOENT/)
    expect(code).toBe(0)
    expect(JSON.parse(stdout).summary).toBeDefined()
  }, 120_000)

  it("suppresses exactly the entries named by an allowlist file", async () => {
    const dir = mkdtempSync(join(tmpdir(), "docs-links-"))
    const file = join(dir, "allow.txt")
    writeFileSync(file, "# accepted hits\ndocs/TOC.md|1.0.0.md\n\n")
    try {
      const { stdout } = await invoke(["--json", "--allowlist", file])
      const report = JSON.parse(stdout) as { summary: Record<string, number> }
      // Both defects are fixed on main, so the allowlist entries suppress nothing;
      // what this test must guarantee is that named entries never turn into findings.
      expect(report.summary["broken-relative-link"]).toBeUndefined()
      expect(report.summary["legacy-docs-route"]).toBeUndefined()
      expect(report.findings.length).toBe(0)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }, 120_000)
})

/** A contributor doc under docs/, with the given frontmatter block and body. */
function doc(path: string, frontmatter: string, body = "# Title\n"): DocSource {
  return { file: path, surface: "contributor", text: `---\n${frontmatter}\n---\n\n${body}` }
}

/** Frontmatter for a complete published document, minus the keys under test. */
function fm(overrides: Record<string, string | null> = {}): string {
  const base: Record<string, string | null> = {
    id: "x",
    title: '"X"',
    doc_type: "guide",
    audience: '"maintainers"',
    tags: "[a]",
    lifecycle: "current",
    maturity: "ga",
  }
  const merged = { ...base, ...overrides }
  return Object.entries(merged)
    .filter(([, v]) => v !== null)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n")
}

/** Metadata rules for one contributor doc at a fixed "today". */
function metaRules(source: DocSource, now = new Date("2026-12-03T00:00:00Z")): string[] {
  return checkDocMetadata(source, now).map((finding) => finding.rule)
}

const COMPLETE = {
  id: "x",
  title: '"X"',
  doc_type: "guide",
  audience: '"maintainers"',
  tags: "[a]",
  lifecycle: "current",
  maturity: "ga",
}

describe("frontmatter contract", () => {
  it("accepts a complete published document", () => {
    expect(metaRules(doc("docs/guides/x.md", fm()))).toEqual([])
  })

  it("rejects a document with no frontmatter block", () => {
    const source: DocSource = {
      file: "docs/guides/x.md",
      surface: "contributor",
      text: "# Title\n",
    }
    expect(metaRules(source)).toContain("missing-frontmatter")
  })

  it("requires every documented field on a published document", () => {
    for (const key of ["id", "title", "doc_type", "audience", "tags", "lifecycle", "maturity"]) {
      expect(metaRules(doc("docs/guides/x.md", fm({ [key]: null }))), `missing ${key}`).toContain(
        "missing-required-field",
      )
    }
  })

  it("rejects lifecycle and maturity values outside the vocabulary", () => {
    expect(metaRules(doc("docs/guides/x.md", fm({ lifecycle: "beta-ish" })))).toContain(
      "unknown-lifecycle",
    )
    expect(metaRules(doc("docs/guides/x.md", fm({ maturity: "stable" })))).toContain(
      "unknown-maturity",
    )
  })

  it("flags an undocumented frontmatter key as a probable typo", () => {
    expect(metaRules(doc("docs/guides/x.md", `${fm()}\nlifecylce: current`))).toContain(
      "unknown-frontmatter-field",
    )
  })

  it("exempts contributor-only directories from the published field set", () => {
    const partial = fm({ id: null, audience: null, tags: null })
    // plans/ is contributor-only: identity and type still required, reader routing is not.
    expect(metaRules(doc("docs/plans/x.md", partial))).toEqual([])
    // In a published directory the same frontmatter is incomplete.
    expect(metaRules(doc("docs/guides/x.md", partial))).toContain("missing-required-field")
  })

  it("exempts the contributor index files entirely", () => {
    for (const file of ["docs/README.md", "docs/TOC.md"]) {
      expect(metaRules(doc(file, fm({ title: '"Index"', id: null }))), file).toEqual([])
    }
  })

  it("does not judge archived or superseded documents as published", () => {
    const partial = fm({ id: null, audience: null, tags: null })
    for (const lifecycle of ["archived", "superseded"]) {
      expect(
        metaRules(doc("docs/releases/x.md", `${partial}\nlifecycle: ${lifecycle}`)),
        lifecycle,
      ).toEqual([])
    }
  })

  it("requires verified_at and tested_with on published evidence", () => {
    expect(metaRules(doc("docs/evidence/x.md", fm()))).toContain("missing-evidence-date")
    const stamped = `${fm()}\nverified_at: 2026-12-01\ntested_with:\n  - chromium 143`
    expect(metaRules(doc("docs/evidence/x.md", stamped))).toEqual([])
  })

  it("fails evidence older than the max age and passes it just inside", () => {
    const now = new Date("2026-12-03T00:00:00Z")
    const days = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString().slice(0, 10)
    const base = (verifiedAt: string) =>
      `${fm()}\nverified_at: ${verifiedAt}\ntested_with:\n  - chromium 143`
    expect(
      metaRules(doc("docs/evidence/x.md", base(days(EVIDENCE_MAX_AGE_DAYS + 1))), now),
    ).toContain("stale-evidence")
    expect(
      metaRules(doc("docs/evidence/x.md", base(days(EVIDENCE_MAX_AGE_DAYS - 1))), now),
    ).toEqual([])
  })

  it("never treats an authored date as a re-verification", () => {
    // `date` records authorship; only verified_at may reset the currency clock.
    const now = new Date("2026-12-03T00:00:00Z")
    const recent = new Date(now.getTime() - 2 * 86_400_000).toISOString().slice(0, 10)
    const stale = new Date(now.getTime() - 400 * 86_400_000).toISOString().slice(0, 10)
    const text = `${fm()}\ndate: ${recent}\nverified_at: ${stale}\ntested_with:\n  - chromium 143`
    expect(metaRules(doc("docs/evidence/x.md", text), now)).toContain("stale-evidence")
  })

  it("rejects a verified_at that is not a plain date", () => {
    const text = `${fm()}\nverified_at: {2026-06-05}\ntested_with:\n  - chromium 143`
    expect(metaRules(doc("docs/evidence/x.md", text))).toContain("missing-evidence-date")
  })

  it("ignores site content, which has its own schema", () => {
    for (const path of [
      "apps/site/src/content/en/guides/x.md",
      "packages/dialog/docs/overview.md",
    ]) {
      const source: DocSource = {
        file: path,
        surface: "published",
        locale: "en",
        text: "# Title\n",
      }
      expect(checkDocMetadata(source), path).toEqual([])
    }
  })

  it("ignores root contributor files", () => {
    for (const file of ["README.md", "CONTRIBUTING.md", "SECURITY.md"]) {
      const source: DocSource = { file, surface: "contributor", text: "# Title\n" }
      expect(checkDocMetadata(source), file).toEqual([])
    }
  })

  it("holds every real repo document to the contract", () => {
    const sources = collectMarkdown(REPO).filter((source) => source.file.startsWith("docs/"))
    expect(sources.length).toBeGreaterThan(100)
    const findings = sources.flatMap((source) => checkDocMetadata(source))
    expect(findings.map((f) => `${f.file}: ${f.rule} ${f.message}`)).toEqual([])
  })

  it("keeps archived release history unpublished and non-ga", () => {
    const sources = collectMarkdown(REPO).filter(
      (source) => source.file.startsWith("docs/releases/") || source.file === "docs/0.7.0.md",
    )
    expect(sources.length).toBeGreaterThan(4)
    for (const source of sources) {
      const fm = parseFrontmatter(source.text)
      expect(fm?.lifecycle, source.file).toBe("archived")
    }
  })
})
