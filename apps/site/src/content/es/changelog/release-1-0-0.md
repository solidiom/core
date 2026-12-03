---
contentSchemaVersion: 1
title: "Solidiom v1.0.0 — Solid 2 estable GA"
description: "v1.0.0: 101 de 103 paquetes publicados en npm en la versión 1.0.0 sobre Solid 2 estable (solid-js/@solidjs/web 2.0.4), puerta de versión 321/0 incluida la puerta de aceptación v1 estable, desplegado en solidiom.org. popover y time-input pendientes de aprobación 2FA en npm (ver el registro)."
keywords: [v1, ga, solid-2, release]
locale: es
maturity: ga
product: "Solidiom"
productLayer: changelog
status: published
date: "2026-12-03"
kind: release
version: "1.0.0"
translationSourceHash: "eb5e14470ab2938e2daf485670d5a667708b72a0d6fdfb5cce57cf7ae0ae444b"
translationStatus: human-reviewed
translationReviewedBy: solidiom-team
translationReviewedAt: 2026-12-03
---

# Solidiom v1.0.0 — Solid 2 stable GA

Release date: 2026-12-03
Marker tag: `v1.0.0` → commit `589d4493` (`chore(release): version packages`)

## What shipped

- **101 of 103** `@solidiom/*` packages published to npm `dist-tag latest` at `1.0.0`,
  verified installable (registry `1.0.0` doc returns HTTP 200 with a tarball).
- Solid toolchain pins (catalog `2.0.4`): `solid-js` `2.0.4`, `@solidjs/web` `2.0.4`,
  `@solidjs/vite-plugin` `3.0.1`. Published tarballs carry the resolved pins
  (e.g. `peerDependencies.solid-js == "2.0.4"`), confirming `catalog:` expansion at publish.
- Release Gate: **321 passed / 0 failed** (includes the stable v1 acceptance gate, §18).
- Site deployed to Cloudflare Pages:
  `https://75bb1aad.solidiom-site.pages.dev` (project `solidiom-site`, branch `main`).

## Known gap: popover + time-input

`@solidiom/popover@1.0.0` and `@solidiom/time-input@1.0.0` are **not** on npm:

- Their `1.0.0` versions are stuck in npm's pending-2FA **staged-publish** queue from the
  `changeset publish` run. Any republish returns
  `409 Conflict — Cannot publish over previously staged version "1.0.0"`.
- `NPM_TOKEN` is a **2FA-restricted** token (`GET /-/npm/v1/user` → 403), so it cannot
  finalize the staged publish headlessly. `dist-tag add` on the stuck version is rejected,
  leaving `latest` safely on `0.7.0` (no dangling tag — `npm i @solidiom/popover` still
  installs working 0.7.0).

**Resolution (needs the npm human 2FA owner, devx-vp):** on npmjs.com, approve (or discard)
the pending 2FA publishes for `@solidiom/popover` and `@solidiom/time-input`. If discarded,
republish from commit `589d4493`:

```
# with an OTP-capable (full-2FA) token
npm publish --access public --tag latest   # in packages/popover and packages/time-input
npm dist-tag add @solidiom/<pkg>@1.0.0 latest
```

## Release-record state

- The version commit `589d4493` lives on branch `release/v1.0.0-local` (pushed) and the
  annotated tag `v1.0.0`; it is **not yet merged into `main`** because the CI `version.yml`
  path never ran (self-hosted runner fleet wedge — see below).
- To land the changelogs + consumed changesets on `main`, open a PR from `release/v1.0.0-local`
  (or `v1.0.0`) and merge; do **not** force-push `main`.

## Operational notes (for the next release)

1. **Self-hosted runner wedge.** `self-hosted-dfw-flex` runners (`solidiom-runner`…`-4`)
   report `online` / `busy=false` but stop claiming jobs (a run sat `queued` for days).
   Restart the runner service on the host (`./svc.sh restart` per runner dir). Until fixed,
   the CI `version.yml`/`release.yml` path is unusable — use the local
   `scripts/release.sh --prepare-version` fallback.
2. **`changeset publish` reports success optimistically** under npm throttling. On a 103-package
   publish npm intermittently 2FA-stages some PUTs while changeset still prints "Successfully
   published". **Verify post-publish** every package's registry `1.0.0` doc returns HTTP 200
   (`https://registry.npmjs.org/<enc-name>/1.0.0`), not just the changeset log.
3. **npm CDN read staleness** (~tens of seconds): `npm view` may lag the write. Verify with
   `curl -H 'Cache-Control: no-cache'` against the individual version doc.
4. **npm deprecating 2FA-bypass tokens** (`gh.io/npm-gat-bypass2fa-deprecation`). A token that
   can publish 101/103 but stalls on the rest is the symptom. Provision an automation/full-2FA
   token, or lower the org publish 2FA threshold, before the next bulk publish.
