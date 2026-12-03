import { describe, expect, it } from "vitest"
import { DEFAULT_CONFIG, validateConfigValues, type RawConfigValues } from "../src/config.js"

function validValues(overrides: Partial<RawConfigValues> = {}): RawConfigValues {
  return {
    namePrefix: DEFAULT_CONFIG.namePrefix,
    runnerCount: DEFAULT_CONFIG.runnerCount,
    flavorName: DEFAULT_CONFIG.flavorName,
    imageName: DEFAULT_CONFIG.imageName,
    rootVolumeSizeGb: DEFAULT_CONFIG.rootVolumeSizeGb,
    dataVolumeSizeGb: DEFAULT_CONFIG.dataVolumeSizeGb,
    externalNetworkName: "public",
    subnetCidr: DEFAULT_CONFIG.subnetCidr,
    dnsNameservers: [...DEFAULT_CONFIG.dnsNameservers],
    assignFloatingIp: DEFAULT_CONFIG.assignFloatingIp,
    sshAllowedCidrs: [],
    githubScope: DEFAULT_CONFIG.githubScope,
    githubOwner: DEFAULT_CONFIG.githubOwner,
    githubRepo: DEFAULT_CONFIG.githubRepo,
    githubAppId: "123456",
    githubAppInstallationId: "98765432",
    runnerLabels: [...DEFAULT_CONFIG.runnerLabels],
    enableAntiAffinity: DEFAULT_CONFIG.enableAntiAffinity,
    nxCacheMaxGb: DEFAULT_CONFIG.nxCacheMaxGb,
    pnpmStoreMaxGb: DEFAULT_CONFIG.pnpmStoreMaxGb,
    ...overrides,
  }
}

describe("config validation", () => {
  it("accepts the default solidiom/core OpenStack configuration", () => {
    expect(() => validateConfigValues(validValues())).not.toThrow()
    expect(DEFAULT_CONFIG.flavorName).toBe("gp.0.8.16")
    expect(DEFAULT_CONFIG.imageName).toBe("Ubuntu 26.04")
    expect(DEFAULT_CONFIG.runnerLabels).toContain("self-hosted-dfw-flex")
    expect(DEFAULT_CONFIG.runnerLabels).toContain("podman")
  })

  it("rejects SSH ingress CIDRs without an SSH public key", () => {
    expect(() =>
      validateConfigValues(validValues({ sshAllowedCidrs: ["203.0.113.10/32"] })),
    ).toThrow(/sshPublicKey/)
  })

  it("rejects invalid CIDRs and non-numeric GitHub App IDs", () => {
    expect(() => validateConfigValues(validValues({ subnetCidr: "not-a-cidr" }))).toThrow(
      /subnetCidr/,
    )
    expect(() => validateConfigValues(validValues({ githubAppId: "abc" }))).toThrow(/githubAppId/)
    expect(() => validateConfigValues(validValues({ githubAppInstallationId: "xyz" }))).toThrow(
      /githubAppInstallationId/,
    )
  })

  it("rejects undersized volumes or out-of-range runner counts", () => {
    expect(() => validateConfigValues(validValues({ runnerCount: 0 }))).toThrow(/runnerCount/)
    expect(() => validateConfigValues(validValues({ dataVolumeSizeGb: 10 }))).toThrow(
      /dataVolumeSizeGb/,
    )
  })

  it("requires an external network name or ID for managed router SNAT", () => {
    expect(() =>
      validateConfigValues(
        validValues({ externalNetworkName: undefined, externalNetworkId: undefined }),
      ),
    ).toThrow(/externalNetworkName/)
  })
})
