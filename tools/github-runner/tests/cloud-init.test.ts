import { gunzipSync } from "node:zlib"
import { describe, expect, it } from "vitest"
import {
  NOVA_USER_DATA_MAX_BYTES,
  buildRunnerEnvFile,
  renderCloudConfigYaml,
  renderCloudInitUserData,
  type CloudInitRenderInput,
} from "../src/cloud-init/render.js"
import { RUNNER_VERSIONS } from "../src/versions.js"

const SAMPLE_INPUT: CloudInitRenderInput = {
  runnerName: "solidiom-gh-runner-01",
  githubScope: "repo",
  githubOwner: "solidiom",
  githubRepo: "core",
  githubAppId: "123456",
  githubAppInstallationId: "98765432",
  githubAppPrivateKey:
    "-----BEGIN RSA PRIVATE KEY-----\nTEST_KEY_BODY\n-----END RSA PRIVATE KEY-----",
  runnerLabels: ["self-hosted-dfw-flex", "openstack", "ubuntu-26.04", "podman"],
  nxCacheMaxGb: 15,
  pnpmStoreMaxGb: 15,
}

describe("cloud-init rendering", () => {
  it("renders a valid gzipped base64 payload well under OpenStack Nova's 65535-byte limit", () => {
    const encoded = renderCloudInitUserData(SAMPLE_INPUT)
    const byteLength = Buffer.byteLength(encoded, "utf8")

    expect(byteLength).toBeGreaterThan(500)
    expect(byteLength).toBeLessThan(NOVA_USER_DATA_MAX_BYTES)

    const yaml = gunzipSync(Buffer.from(encoded, "base64")).toString("utf8")
    expect(yaml.startsWith("#cloud-config\n")).toBe(true)
    expect(yaml).toContain("hostname: solidiom-gh-runner-01")
    expect(yaml).toContain("/usr/local/sbin/solidiom-runner-bootstrap.sh")
  })

  it("writes the GitHub App private key as root-only 0600 and installs native Podman tooling", () => {
    const yaml = renderCloudConfigYaml(SAMPLE_INPUT)

    expect(yaml).toMatch(
      /path: \/etc\/github-runner\/app-key\.pem\n\s+permissions: "0600"\n\s+owner: root:root/,
    )
    expect(yaml).toMatch(
      /path: \/usr\/local\/sbin\/solidiom-runner-token\.sh\n\s+permissions: "0700"\n\s+owner: root:root/,
    )
    expect(yaml).toContain("path: /usr/local/bin/docker")
    expect(yaml).toContain("path: /usr/local/bin/solidiom-runner-loop.sh")
    expect(yaml).toContain("path: /usr/local/bin/solidiom-job-hooks.sh")
    expect(yaml).toContain("path: /usr/local/sbin/solidiom-runner-maintenance.sh")
  })

  it("embeds pinned repo versions and ephemeral runner metadata in runner.env", () => {
    const env = buildRunnerEnvFile(SAMPLE_INPUT)

    expect(env).toContain("RUNNER_NAME='solidiom-gh-runner-01'")
    expect(env).toContain("RUNNER_LABELS='self-hosted-dfw-flex,openstack,ubuntu-26.04,podman'")
    expect(env).toContain("GITHUB_URL='https://github.com/solidiom/core'")
    expect(env).toContain(`PNPM_VERSION='${RUNNER_VERSIONS.pnpm}'`)
    expect(env).toContain(`BUN_VERSION='${RUNNER_VERSIONS.bun}'`)
    expect(env).toContain(`PLAYWRIGHT_IMAGE='${RUNNER_VERSIONS.playwrightImage}'`)
    expect(env).toContain(`ACTIONS_RUNNER_SHA256='${RUNNER_VERSIONS.actionsRunnerSha256}'`)
  })

  it("supports org-scoped GitHub registration URLs", () => {
    const env = buildRunnerEnvFile({ ...SAMPLE_INPUT, githubScope: "org" })
    expect(env).toContain("GITHUB_URL='https://github.com/solidiom'")
  })
})
