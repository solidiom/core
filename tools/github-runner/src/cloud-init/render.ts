import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { gzipSync } from "node:zlib"
import type { GithubScope } from "../config.js"
import { RUNNER_VERSIONS } from "../versions.js"

/** OpenStack Nova enforces a 65,535-byte ceiling on base64-encoded user_data. */
export const NOVA_USER_DATA_MAX_BYTES = 65_535

const CLOUD_INIT_DIR = dirname(fileURLToPath(import.meta.url))

export interface CloudInitRenderInput {
  runnerName: string
  githubScope: GithubScope
  githubOwner: string
  githubRepo: string
  githubAppId: string
  githubAppInstallationId: string
  githubAppPrivateKey: string
  runnerLabels: string[]
  runnerGroup?: string
  nxCacheMaxGb: number
  pnpmStoreMaxGb: number
}

function readScript(filename: string): string {
  return readFileSync(join(CLOUD_INIT_DIR, filename), "utf8")
}

function b64(content: string): string {
  return Buffer.from(content, "utf8").toString("base64")
}

function shellQuote(value: string): string {
  return `'${value.replace(/'/g, "'\\''")}'`
}

export function buildRunnerEnvFile(input: CloudInitRenderInput): string {
  const githubUrl =
    input.githubScope === "org"
      ? `https://github.com/${input.githubOwner}`
      : `https://github.com/${input.githubOwner}/${input.githubRepo}`

  const lines = [
    `RUNNER_NAME=${shellQuote(input.runnerName)}`,
    `RUNNER_LABELS=${shellQuote(input.runnerLabels.join(","))}`,
    `RUNNER_GROUP=${shellQuote(input.runnerGroup ?? "")}`,
    `GITHUB_SCOPE=${shellQuote(input.githubScope)}`,
    `GITHUB_OWNER=${shellQuote(input.githubOwner)}`,
    `GITHUB_REPO=${shellQuote(input.githubRepo)}`,
    `GITHUB_URL=${shellQuote(githubUrl)}`,
    `GITHUB_APP_ID=${shellQuote(input.githubAppId)}`,
    `GITHUB_APP_INSTALLATION_ID=${shellQuote(input.githubAppInstallationId)}`,
    `NODE_TOOLCACHE_VERSIONS=${shellQuote(RUNNER_VERSIONS.nodeToolcache.join(" "))}`,
    `NODE_DEFAULT_VERSION=${shellQuote(RUNNER_VERSIONS.nodeToolcache[1])}`,
    `PNPM_VERSION=${shellQuote(RUNNER_VERSIONS.pnpm)}`,
    `YARN_VERSION=${shellQuote(RUNNER_VERSIONS.yarn)}`,
    `BUN_VERSION=${shellQuote(RUNNER_VERSIONS.bun)}`,
    `PLAYWRIGHT_IMAGE=${shellQuote(RUNNER_VERSIONS.playwrightImage)}`,
    `ACTIONS_RUNNER_VERSION=${shellQuote(RUNNER_VERSIONS.actionsRunner)}`,
    `ACTIONS_RUNNER_SHA256=${shellQuote(RUNNER_VERSIONS.actionsRunnerSha256)}`,
    `NX_CACHE_MAX_GB=${shellQuote(String(input.nxCacheMaxGb))}`,
    `PNPM_STORE_MAX_GB=${shellQuote(String(input.pnpmStoreMaxGb))}`,
  ]

  return `${lines.join("\n")}\n`
}

interface CloudInitFileEntry {
  path: string
  permissions: string
  owner: string
  content: string
}

/**
 * Renders the uncompressed `#cloud-config` YAML document for a runner VM.
 */
export function renderCloudConfigYaml(input: CloudInitRenderInput): string {
  const files: CloudInitFileEntry[] = [
    {
      path: "/etc/github-runner/runner.env",
      permissions: "0644",
      owner: "root:root",
      content: buildRunnerEnvFile(input),
    },
    {
      path: "/etc/github-runner/app-key.pem",
      permissions: "0600",
      owner: "root:root",
      content: `${input.githubAppPrivateKey.trim()}\n`,
    },
    {
      path: "/usr/local/bin/docker",
      permissions: "0755",
      owner: "root:root",
      content: readScript("docker-shim.sh"),
    },
    {
      path: "/usr/local/sbin/solidiom-runner-token.sh",
      permissions: "0700",
      owner: "root:root",
      content: readScript("runner-token.sh"),
    },
    {
      path: "/usr/local/bin/solidiom-runner-loop.sh",
      permissions: "0755",
      owner: "root:root",
      content: readScript("runner-loop.sh"),
    },
    {
      path: "/usr/local/bin/solidiom-job-hooks.sh",
      permissions: "0755",
      owner: "root:root",
      content: readScript("job-hooks.sh"),
    },
    {
      path: "/usr/local/sbin/solidiom-runner-maintenance.sh",
      permissions: "0755",
      owner: "root:root",
      content: readScript("maintenance.sh"),
    },
    {
      path: "/usr/local/sbin/solidiom-runner-bootstrap.sh",
      permissions: "0700",
      owner: "root:root",
      content: readScript("bootstrap.sh"),
    },
  ]

  const fileBlocks = files
    .map(
      (file) =>
        `  - path: ${file.path}\n` +
        `    permissions: "${file.permissions}"\n` +
        `    owner: ${file.owner}\n` +
        `    encoding: b64\n` +
        `    content: ${b64(file.content)}`,
    )
    .join("\n")

  return [
    "#cloud-config",
    `hostname: ${input.runnerName}`,
    "manage_etc_hosts: true",
    "package_update: false",
    "package_upgrade: false",
    "write_files:",
    fileBlocks,
    "runcmd:",
    "  - [/usr/local/sbin/solidiom-runner-bootstrap.sh]",
    "",
  ].join("\n")
}

/**
 * Compresses the cloud-config document with gzip and base64-encodes it for
 * OpenStack Nova `userData` (cloud-init natively decompresses gzipped user-data).
 * Enforces the OpenStack Nova 65,535-byte ceiling.
 */
export function renderCloudInitUserData(input: CloudInitRenderInput): string {
  const yaml = renderCloudConfigYaml(input)
  const compressed = gzipSync(Buffer.from(yaml, "utf8"), { level: 9 })
  const encoded = compressed.toString("base64")

  if (Buffer.byteLength(encoded, "utf8") > NOVA_USER_DATA_MAX_BYTES) {
    throw new Error(
      `Rendered cloud-init user_data (${encoded.length} bytes) exceeds OpenStack Nova limit (${NOVA_USER_DATA_MAX_BYTES} bytes)`,
    )
  }

  return encoded
}
