/**
 * Single source of truth for pinned toolchain, container image, and runner
 * versions installed on the solidiom/core OpenStack runner VMs.
 *
 * `tests/version-sync.test.ts` asserts that repo-coupled pins (pnpm, yarn, bun,
 * Playwright version + digest, Node majors) stay synchronized with the monorepo
 * manifests and workflows.
 */
export const RUNNER_VERSIONS = {
  /** Node.js versions pre-populated in /opt/hostedtoolcache/node for instant setup-node hits. */
  nodeToolcache: ["24.0.0", "24.23.0", "26.14.0"] as const,
  /** Primary Node version used by ci-required.yml and setup action default. */
  defaultNodeMajor: "24",
  /** Exact pnpm version from root package.json#packageManager. */
  pnpm: "10.34.5",
  /** Exact yarn version from .mise.toml (for cli-smoke-create matrix). */
  yarn: "1.22.22",
  /** Exact bun version from .mise.toml and ci-packages.yml (for cli-smoke-create matrix). */
  bun: "1.3.14",
  /** Exact @playwright/test version from root package.json. */
  playwright: "1.63.0",
  /** Digest-pinned Playwright container image used by browser/a11y/visual/gate jobs. */
  playwrightImage:
    "mcr.microsoft.com/playwright:v1.63.0-noble@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27",
  /** Official GitHub Actions Linux x64 runner release + SHA-256 digest. */
  actionsRunner: "2.338.2",
  actionsRunnerSha256: "baebf204307bac6193480852732f0aba2ae97b6c5597c244f4d5558390147c40",
} as const
