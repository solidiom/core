import * as pulumi from "@pulumi/pulumi"

export type GithubScope = "repo" | "org"

export interface RunnerPoolConfig {
  namePrefix: string
  runnerCount: number
  flavorName: string
  imageName: string
  imageId?: string
  availabilityZone?: string
  rootVolumeSizeGb: number
  dataVolumeSizeGb: number
  volumeType?: string

  // Managed OpenStack Neutron network/subnet/router
  externalNetworkName?: string
  externalNetworkId?: string
  subnetCidr: string
  dnsNameservers: string[]
  assignFloatingIp: boolean

  // Security (ingress denied by default)
  sshAllowedCidrs: string[]
  sshPublicKey?: string

  // GitHub App authentication (short-lived 1h registration tokens)
  githubScope: GithubScope
  githubOwner: string
  githubRepo: string
  githubAppId: string
  githubAppInstallationId: string
  githubAppPrivateKey: pulumi.Output<string>
  runnerLabels: string[]
  runnerGroup?: string

  // Reliability & cache retention
  enableAntiAffinity: boolean
  nxCacheMaxGb: number
  pnpmStoreMaxGb: number
}

export const DEFAULT_CONFIG = {
  namePrefix: "solidiom-gh-runner",
  runnerCount: 2,
  flavorName: "gp.0.8.16",
  imageName: "Ubuntu 26.04",
  rootVolumeSizeGb: 40,
  dataVolumeSizeGb: 120,
  subnetCidr: "10.42.0.0/24",
  dnsNameservers: ["1.1.1.1", "8.8.8.8"],
  assignFloatingIp: false,
  sshAllowedCidrs: [] as string[],
  githubScope: "repo" as GithubScope,
  githubOwner: "solidiom",
  githubRepo: "core",
  runnerLabels: ["self-hosted-dfw-flex", "openstack", "ubuntu-26.04", "podman"],
  enableAntiAffinity: true,
  nxCacheMaxGb: 15,
  pnpmStoreMaxGb: 15,
} as const

const IPV4_CIDR_RE =
  /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\/(?:[0-9]|[12]\d|3[0-2])$/

const SAFE_LABEL_RE = /^[A-Za-z0-9._-]+$/

export interface RawConfigValues {
  namePrefix: string
  runnerCount: number
  flavorName: string
  imageName: string
  imageId?: string
  availabilityZone?: string
  rootVolumeSizeGb: number
  dataVolumeSizeGb: number
  volumeType?: string
  externalNetworkName?: string
  externalNetworkId?: string
  subnetCidr: string
  dnsNameservers: string[]
  assignFloatingIp: boolean
  sshAllowedCidrs: string[]
  sshPublicKey?: string
  githubScope: string
  githubOwner: string
  githubRepo: string
  githubAppId: string
  githubAppInstallationId: string
  runnerLabels: string[]
  runnerGroup?: string
  enableAntiAffinity: boolean
  nxCacheMaxGb: number
  pnpmStoreMaxGb: number
}

export function validateConfigValues(values: RawConfigValues): void {
  if (!/^[a-z0-9][a-z0-9-]{1,40}$/.test(values.namePrefix)) {
    throw new Error(
      `namePrefix '${values.namePrefix}' must be 2-41 lowercase alphanumeric/hyphen characters starting with a letter or digit`,
    )
  }
  if (!Number.isInteger(values.runnerCount) || values.runnerCount < 1 || values.runnerCount > 32) {
    throw new Error(`runnerCount must be an integer between 1 and 32 (got ${values.runnerCount})`)
  }
  if (values.rootVolumeSizeGb < 20) {
    throw new Error(`rootVolumeSizeGb must be >= 20 GB (got ${values.rootVolumeSizeGb})`)
  }
  if (values.dataVolumeSizeGb < 40) {
    throw new Error(`dataVolumeSizeGb must be >= 40 GB (got ${values.dataVolumeSizeGb})`)
  }
  if (!values.externalNetworkId && !values.externalNetworkName) {
    throw new Error(
      "Either externalNetworkName or externalNetworkId must be configured so the managed router has outbound SNAT",
    )
  }
  if (!IPV4_CIDR_RE.test(values.subnetCidr)) {
    throw new Error(
      `subnetCidr '${values.subnetCidr}' must be a valid IPv4 CIDR (e.g. 10.42.0.0/24)`,
    )
  }
  if (values.dnsNameservers.length === 0) {
    throw new Error("dnsNameservers must contain at least one DNS resolver")
  }
  for (const cidr of values.sshAllowedCidrs) {
    if (!IPV4_CIDR_RE.test(cidr)) {
      throw new Error(`Invalid SSH CIDR '${cidr}' in sshAllowedCidrs`)
    }
  }
  if (values.sshAllowedCidrs.length > 0 && !values.sshPublicKey) {
    throw new Error("sshPublicKey must be configured whenever sshAllowedCidrs is non-empty")
  }
  if (values.githubScope !== "repo" && values.githubScope !== "org") {
    throw new Error(`githubScope must be 'repo' or 'org' (got '${values.githubScope}')`)
  }
  if (!values.githubOwner.trim()) {
    throw new Error("githubOwner must be non-empty")
  }
  if (values.githubScope === "repo" && !values.githubRepo.trim()) {
    throw new Error("githubRepo must be non-empty when githubScope is 'repo'")
  }
  if (!/^\d+$/.test(values.githubAppId)) {
    throw new Error(`githubAppId must be numeric (got '${values.githubAppId}')`)
  }
  if (!/^\d+$/.test(values.githubAppInstallationId)) {
    throw new Error(
      `githubAppInstallationId must be numeric (got '${values.githubAppInstallationId}')`,
    )
  }
  if (values.runnerLabels.length === 0) {
    throw new Error("runnerLabels must include at least one label (e.g. self-hosted-dfw-flex)")
  }
  for (const label of values.runnerLabels) {
    if (!SAFE_LABEL_RE.test(label)) {
      throw new Error(`Invalid runner label '${label}' (allowed: letters, digits, '.', '_', '-')`)
    }
  }
  if (values.nxCacheMaxGb < 2 || values.pnpmStoreMaxGb < 2) {
    throw new Error("nxCacheMaxGb and pnpmStoreMaxGb must each be >= 2 GB")
  }
}

export function loadConfig(): RunnerPoolConfig {
  const cfg = new pulumi.Config()

  const values: RawConfigValues = {
    namePrefix: cfg.get("namePrefix") ?? DEFAULT_CONFIG.namePrefix,
    runnerCount: cfg.getNumber("runnerCount") ?? DEFAULT_CONFIG.runnerCount,
    flavorName: cfg.get("flavorName") ?? DEFAULT_CONFIG.flavorName,
    imageName: cfg.get("imageName") ?? DEFAULT_CONFIG.imageName,
    imageId: cfg.get("imageId"),
    availabilityZone: cfg.get("availabilityZone"),
    rootVolumeSizeGb: cfg.getNumber("rootVolumeSizeGb") ?? DEFAULT_CONFIG.rootVolumeSizeGb,
    dataVolumeSizeGb: cfg.getNumber("dataVolumeSizeGb") ?? DEFAULT_CONFIG.dataVolumeSizeGb,
    volumeType: cfg.get("volumeType"),
    externalNetworkName: cfg.get("externalNetworkName") ?? "public",
    externalNetworkId: cfg.get("externalNetworkId"),
    subnetCidr: cfg.get("subnetCidr") ?? DEFAULT_CONFIG.subnetCidr,
    dnsNameservers: cfg.getObject<string[]>("dnsNameservers") ?? [...DEFAULT_CONFIG.dnsNameservers],
    assignFloatingIp: cfg.getBoolean("assignFloatingIp") ?? DEFAULT_CONFIG.assignFloatingIp,
    sshAllowedCidrs: cfg.getObject<string[]>("sshAllowedCidrs") ?? [
      ...DEFAULT_CONFIG.sshAllowedCidrs,
    ],
    sshPublicKey: cfg.get("sshPublicKey"),
    githubScope: cfg.get("githubScope") ?? DEFAULT_CONFIG.githubScope,
    githubOwner: cfg.get("githubOwner") ?? DEFAULT_CONFIG.githubOwner,
    githubRepo: cfg.get("githubRepo") ?? DEFAULT_CONFIG.githubRepo,
    githubAppId: cfg.require("githubAppId"),
    githubAppInstallationId: cfg.require("githubAppInstallationId"),
    runnerLabels: cfg.getObject<string[]>("runnerLabels") ?? [...DEFAULT_CONFIG.runnerLabels],
    runnerGroup: cfg.get("runnerGroup"),
    enableAntiAffinity: cfg.getBoolean("enableAntiAffinity") ?? DEFAULT_CONFIG.enableAntiAffinity,
    nxCacheMaxGb: cfg.getNumber("nxCacheMaxGb") ?? DEFAULT_CONFIG.nxCacheMaxGb,
    pnpmStoreMaxGb: cfg.getNumber("pnpmStoreMaxGb") ?? DEFAULT_CONFIG.pnpmStoreMaxGb,
  }

  validateConfigValues(values)

  return {
    ...values,
    githubScope: values.githubScope as GithubScope,
    githubAppPrivateKey: cfg.requireSecret("githubAppPrivateKey"),
  }
}
