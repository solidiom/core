---
id: documentation-index
title: "Solidiom Documentation"
doc_type: index
audience: "Solidiom contributors and maintainers"
tags: [documentation, navigation, lifecycle]
lifecycle: current
maturity: ga
authority: documentation navigation and conventions
volatility: medium
---

# Solidiom Documentation

Internal documentation for Solidiom contributors and maintainers.

## Read first

- **Current plans and priorities:** [`docs/plans/README.md`](plans/README.md)
- **Consolidated execution plan (status, DoD, sequencing, library roadmap):** [`docs/plans/consolidated-plan.md`](plans/consolidated-plan.md)
- **Website architecture:** [`docs/architecture/website.md`](architecture/website.md)
- **Core library architecture:** [`docs/architecture/design.md`](architecture/design.md)

## Full table of contents

For a complete, grouped index of every document under `docs/`, see
[`docs/TOC.md`](TOC.md).

## Directory structure

| Directory           | Purpose                                                                                                                                                                                     | Publishable |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `architecture/`     | Stable system design and accepted decisions                                                                                                                                                 | yes         |
| `contracts/`        | Binding schemas, rules, and policies                                                                                                                                                        | yes         |
| `guides/`           | Task-oriented contributor instructions                                                                                                                                                      | yes         |
| `operations/`       | Deployment, CI, rollback, and ops runbooks                                                                                                                                                  | no          |
| `plans/`            | Active status, priorities, and sequencing                                                                                                                                                   | no          |
| `qa/`               | Quality audits and support/perf matrices                                                                                                                                                    | yes         |
| `evidence/`         | Generated or recorded verification evidence                                                                                                                                                 | yes         |
| `at-audit-results/` | Per-primitive assistive-technology records                                                                                                                                                  | yes         |
| `releases/`         | Published release notes — source of truth for the website changelog: regenerate `apps/site/src/content/{en,es}/changelog/<slug>.md` from the record and re-run `pnpm run translation:check` | yes         |
| `archive/`          | Pre-GA release history, non-authoritative                                                                                                                                                   | no          |
| `templates/`        | Fill-in-the-blank records                                                                                                                                                                   | no          |

The **Publishable** column is the committed decision about which documents reach the
website under `/docs/<directory>/<slug>/`; the glob it describes lives in
`tools/lib/doc-metadata.ts`. A document publishes when its directory is marked `yes`
above **and** its `lifecycle` is neither `archived` nor `superseded`.

`docs/README.md` and `docs/TOC.md` are contributor navigation: not published, and exempt
from the `id` requirement that applies to every other document.

## Plan authority

| Question                                    | Authority                                          |
| ------------------------------------------- | -------------------------------------------------- |
| What is happening now?                      | `docs/plans/README.md`                             |
| Which tasks are open or complete?           | `docs/plans/consolidated-plan.md`                  |
| What must catalog items satisfy?            | `docs/plans/consolidated-plan.md` §8               |
| In what order should work run?              | `docs/plans/consolidated-plan.md` §6/§7            |
| What is the active library release roadmap? | `docs/plans/consolidated-plan.md` §5               |
| Why were catalog decisions D1–D6 made?      | `docs/architecture/decisions/catalog-decisions.md` |
| Why are typeset/prose recipe utilities?     | `docs/architecture/decisions/typeset.md`           |

## Lifecycle

Every authored Markdown document carries a `lifecycle` field in YAML frontmatter.

| Value        | Meaning                                | Use                                                         |
| ------------ | -------------------------------------- | ----------------------------------------------------------- |
| `current`    | Stable and applicable                  | Use as the current design or reference                      |
| `active`     | Changes as work progresses             | Check recent status before relying on details               |
| `superseded` | Replaced by a named authority          | Follow `superseded_by`; retain only as a compatibility stub |
| `stale`      | Known to be outdated                   | Do not cite until repaired                                  |
| `archived`   | Historical, non-authoritative evidence | Use for context only; never infer current status            |

## Release maturity

Every authored document also carries `maturity`, the release gate that
`docs/contracts/translation-policy.md` enforces: Spanish content must exist, carry a
matching `translationSourceHash`, and be `human-reviewed` before a document may be
promoted to `ga`. A document claiming `ga` without a reviewed Spanish counterpart is a
defect, and `pnpm run docs:links` rejects any value outside the table below.

| Value   | Meaning                                             |
| ------- | --------------------------------------------------- |
| `draft` | Not release content; translation is report-only     |
| `beta`  | Pre-release or pre-GA history; translation optional |
| `ga`    | Release content; requires a reviewed Spanish twin   |

## Evidence currency

Documents under `evidence/` and `at-audit-results/` assert test results, so each one
declares when it was last verified and against what:

```yaml
verified_at: 2026-12-03 # when the evidence was produced or re-confirmed
tested_with: # exact tooling the run used
  - chromium 143
  - voiceover 26.2
```

A published evidence document older than the max age in `tools/lib/doc-metadata.ts`
(180 days) fails `pnpm run docs:links` until it is re-verified. A published conformance
claim must never outlive the run that supports it.

## Conventions

- Group by reader intent, not by document type alone.
- Keep normal authored paths at `docs/<category>/<file>`; `docs/architecture/decisions/<file>` is the approved deeper namespace.
- Put volatile status, counters, queues, and expected command results in one authoritative active plan only.
- Put durable rationale in architecture or decision records, not task trackers.
- Keep compatibility stubs short and point them to the replacement authority.
- Generated reports belong in `docs/evidence/` and are not hand-edited.
- Non-Markdown support files belong in `docs/assets/` unless a binding contract requires another location.
- Frontmatter is mandatory for authored Markdown: `id`, `title`, `doc_type`, `audience`,
  `tags`, `lifecycle`, and `maturity`; published evidence also needs `verified_at` and
  `tested_with`. `pnpm run docs:links` enforces every one of these.
- Prefer repository-root-relative paths in prose when naming canonical files.
- Run formatting and link/reference checks after moving a document.
