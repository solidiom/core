import * as pulumi from "@pulumi/pulumi"
import { beforeAll, describe, expect, it } from "vitest"
import { DEFAULT_CONFIG, type RunnerPoolConfig } from "../src/config.js"
import { ManagedRunnerNetwork } from "../src/network.js"
import { RunnerPool } from "../src/runner-pool.js"
import { RunnerSecurity } from "../src/security.js"

interface RecordedResource {
  type: string
  name: string
  inputs: Record<string, unknown>
}

const recordedResources: RecordedResource[] = []

function awaitOutput<T>(output: pulumi.Output<T>): Promise<T> {
  return new Promise((resolve) => {
    output.apply((value) => {
      resolve(value)
      return value
    })
  })
}

beforeAll(() => {
  pulumi.runtime.setMocks(
    {
      newResource(args: pulumi.runtime.MockResourceArgs) {
        recordedResources.push({
          type: args.type,
          name: args.name,
          inputs: args.inputs,
        })
        const outputs: Record<string, unknown> = { ...args.inputs }
        if (args.type === "openstack:compute/instance:Instance") {
          outputs.accessIpV4 = "10.42.0.10"
        }
        if (args.type === "openstack:networking/floatingIp:FloatingIp") {
          outputs.address = "203.0.113.55"
        }
        return {
          id: `${args.name}-id`,
          state: outputs,
        }
      },
      call(args: pulumi.runtime.MockCallArgs) {
        if (args.token === "openstack:networking/getNetwork:getNetwork") {
          return { id: "ext-net-id", name: args.inputs.name ?? "public" }
        }
        if (args.token === "openstack:images/getImage:getImage") {
          return { id: "ubuntu-26-04-image-id", name: args.inputs.name ?? "Ubuntu 26.04" }
        }
        if (args.token === "openstack:networking/getPort:getPort") {
          return { id: "port-id" }
        }
        return {}
      },
    },
    "solidiom-github-runner",
    "test",
    false,
  )
})

function makeTestConfig(overrides: Partial<RunnerPoolConfig> = {}): RunnerPoolConfig {
  return {
    namePrefix: DEFAULT_CONFIG.namePrefix,
    runnerCount: 2,
    flavorName: DEFAULT_CONFIG.flavorName,
    imageName: DEFAULT_CONFIG.imageName,
    rootVolumeSizeGb: DEFAULT_CONFIG.rootVolumeSizeGb,
    dataVolumeSizeGb: DEFAULT_CONFIG.dataVolumeSizeGb,
    externalNetworkName: "public",
    subnetCidr: DEFAULT_CONFIG.subnetCidr,
    dnsNameservers: [...DEFAULT_CONFIG.dnsNameservers],
    assignFloatingIp: false,
    sshAllowedCidrs: [],
    githubScope: "repo",
    githubOwner: "solidiom",
    githubRepo: "core",
    githubAppId: "123456",
    githubAppInstallationId: "98765432",
    githubAppPrivateKey: pulumi.secret(
      "-----BEGIN RSA PRIVATE KEY-----\nMOCK\n-----END RSA PRIVATE KEY-----",
    ),
    runnerLabels: [...DEFAULT_CONFIG.runnerLabels],
    enableAntiAffinity: true,
    nxCacheMaxGb: 15,
    pnpmStoreMaxGb: 15,
    ...overrides,
  }
}

describe("OpenStack Pulumi stack resources", () => {
  it("provisions managed network, egress-only security group, and 2 native-Podman gp.0.8.16 runners", async () => {
    recordedResources.length = 0
    const cfg = makeTestConfig()

    const network = new ManagedRunnerNetwork("test-net", cfg)
    const security = new RunnerSecurity("test-sec", cfg)
    const pool = new RunnerPool("test-pool", {
      config: cfg,
      network,
      security,
      stackName: "test",
    })

    // Resolve outputs so all Pulumi resource registrations complete.
    expect(pool.nodes).toHaveLength(2)
    await Promise.all([
      awaitOutput(network.router.id),
      awaitOutput(security.securityGroup.id),
      ...pool.nodes.map((n) => awaitOutput(n.instanceId)),
      ...pool.nodes.map((n) => awaitOutput(n.dataVolumeId)),
      ...pool.nodes.map((n) => awaitOutput(n.volumeAttachmentId)),
    ])

    // Managed Neutron network, subnet, SNAT router, router interface
    const routers = recordedResources.filter((r) => r.type === "openstack:networking/router:Router")
    expect(routers).toHaveLength(1)
    expect(routers[0]?.inputs.enableSnat).toBe(true)

    const routerIfaces = recordedResources.filter(
      (r) => r.type === "openstack:networking/routerInterface:RouterInterface",
    )
    expect(routerIfaces).toHaveLength(1)

    // Security group: delete default rules, 5 egress rules, 0 ingress rules
    const sgRules = recordedResources.filter(
      (r) => r.type === "openstack:networking/secGroupRule:SecGroupRule",
    )
    expect(sgRules.filter((r) => r.inputs.direction === "egress")).toHaveLength(5)
    expect(sgRules.filter((r) => r.inputs.direction === "ingress")).toHaveLength(0)

    // Anti-affinity ServerGroup
    const serverGroups = recordedResources.filter(
      (r) => r.type === "openstack:compute/serverGroup:ServerGroup",
    )
    expect(serverGroups).toHaveLength(1)
    expect(serverGroups[0]?.inputs.policies).toBe("soft-anti-affinity")

    // Compute instances (gp.0.8.16, Ubuntu 26.04 boot volume, Podman metadata)
    const instances = recordedResources.filter(
      (r) => r.type === "openstack:compute/instance:Instance",
    )
    expect(instances).toHaveLength(2)
    for (const instance of instances) {
      expect(instance.inputs.flavorName).toBe("gp.0.8.16")
      const meta = instance.inputs.metadata as Record<string, string>
      expect(meta.container_runtime).toBe("podman")
      expect(meta.runner_labels).toContain("self-hosted-dfw-flex")
    }

    // Dedicated Cinder cache volumes & attachments
    const volumes = recordedResources.filter(
      (r) => r.type === "openstack:blockstorage/volume:Volume",
    )
    expect(volumes).toHaveLength(2)
    expect(volumes.every((v) => v.inputs.size === 120)).toBe(true)

    const attaches = recordedResources.filter(
      (r) => r.type === "openstack:compute/volumeAttach:VolumeAttach",
    )
    expect(attaches).toHaveLength(2)

    // No Floating IPs by default
    const fips = recordedResources.filter(
      (r) => r.type === "openstack:networking/floatingIp:FloatingIp",
    )
    expect(fips).toHaveLength(0)
  })
})
