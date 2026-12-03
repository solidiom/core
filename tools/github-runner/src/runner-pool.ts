import * as openstack from "@pulumi/openstack"
import * as pulumi from "@pulumi/pulumi"
import { renderCloudInitUserData } from "./cloud-init/render.js"
import type { RunnerPoolConfig } from "./config.js"
import type { ManagedRunnerNetwork } from "./network.js"
import type { RunnerSecurity } from "./security.js"

export interface RunnerNodeOutputs {
  name: string
  instanceId: pulumi.Output<string>
  privateIp: pulumi.Output<string>
  dataVolumeId: pulumi.Output<string>
  volumeAttachmentId: pulumi.Output<string>
  floatingIp?: pulumi.Output<string>
}

export interface RunnerPoolArgs {
  config: RunnerPoolConfig
  network: ManagedRunnerNetwork
  security: RunnerSecurity
  stackName: string
}

/**
 * Provisions the OpenStack self-hosted GitHub Actions runner pool:
 * - Soft-anti-affinity Nova ServerGroup (when runnerCount > 1)
 * - Dedicated Cinder data/cache volume per VM (/mnt/runner-data)
 * - Ubuntu 26.04 gp.0.8.16 Compute Instances with native-Podman cloud-init
 * - Optional Floating IPs (disabled by default; outbound SNAT uses managed router)
 */
export class RunnerPool extends pulumi.ComponentResource {
  public readonly serverGroup?: openstack.compute.ServerGroup
  public readonly nodes: RunnerNodeOutputs[] = []

  constructor(name: string, args: RunnerPoolArgs, opts?: pulumi.ComponentResourceOptions) {
    super("solidiom:openstack:RunnerPool", name, {}, opts)

    const { config: cfg, network, security, stackName } = args

    const imageId: pulumi.Output<string> = cfg.imageId
      ? pulumi.output(cfg.imageId)
      : openstack.images
          .getImageOutput(
            {
              name: cfg.imageName,
              mostRecent: true,
            },
            { parent: this },
          )
          .apply((img) => img.id)

    if (cfg.enableAntiAffinity && cfg.runnerCount > 1) {
      this.serverGroup = new openstack.compute.ServerGroup(
        `${cfg.namePrefix}-anti-affinity`,
        {
          name: `${cfg.namePrefix}-anti-affinity`,
          policies: "soft-anti-affinity",
        },
        { parent: this },
      )
    }

    for (let i = 1; i <= cfg.runnerCount; i++) {
      const runnerName = `${cfg.namePrefix}-${String(i).padStart(2, "0")}`

      const dataVolume = new openstack.blockstorage.Volume(
        `${runnerName}-data`,
        {
          name: `${runnerName}-data`,
          size: cfg.dataVolumeSizeGb,
          volumeType: cfg.volumeType,
          availabilityZone: cfg.availabilityZone,
          description: `Persistent Podman, pnpm, Nx, and _work cache volume for ${runnerName}`,
        },
        { parent: this },
      )

      const userData = cfg.githubAppPrivateKey.apply((privateKey) =>
        renderCloudInitUserData({
          runnerName,
          githubScope: cfg.githubScope,
          githubOwner: cfg.githubOwner,
          githubRepo: cfg.githubRepo,
          githubAppId: cfg.githubAppId,
          githubAppInstallationId: cfg.githubAppInstallationId,
          githubAppPrivateKey: privateKey,
          runnerLabels: cfg.runnerLabels,
          runnerGroup: cfg.runnerGroup,
          nxCacheMaxGb: cfg.nxCacheMaxGb,
          pnpmStoreMaxGb: cfg.pnpmStoreMaxGb,
        }),
      )

      const instance = new openstack.compute.Instance(
        runnerName,
        {
          name: runnerName,
          flavorName: cfg.flavorName,
          availabilityZone: cfg.availabilityZone,
          keyPair: security.keypair?.name,
          securityGroups: [security.securityGroup.name],
          networks: [{ uuid: network.network.id }],
          blockDevices: [
            {
              uuid: imageId,
              sourceType: "image",
              destinationType: "volume",
              volumeSize: cfg.rootVolumeSizeGb,
              volumeType: cfg.volumeType,
              bootIndex: 0,
              deleteOnTermination: true,
            },
          ],
          schedulerHints: this.serverGroup ? [{ group: this.serverGroup.id }] : undefined,
          userData,
          metadata: {
            project: "solidiom",
            repository: `${cfg.githubOwner}/${cfg.githubRepo}`,
            role: "github-runner",
            container_runtime: "podman",
            runner_labels: cfg.runnerLabels.join(","),
            managed_by: "pulumi",
            stack: stackName,
          },
        },
        {
          parent: this,
          dependsOn: [network.routerInterface],
          additionalSecretOutputs: ["userData"],
        },
      )

      const volumeAttach = new openstack.compute.VolumeAttach(
        `${runnerName}-data-attach`,
        {
          instanceId: instance.id,
          volumeId: dataVolume.id,
        },
        { parent: this },
      )

      let floatingIpOutput: pulumi.Output<string> | undefined
      if (cfg.assignFloatingIp) {
        const fip = new openstack.networking.FloatingIp(
          `${runnerName}-fip`,
          {
            pool: network.externalNetworkName,
            description: `Optional floating IP for ${runnerName}`,
          },
          { parent: this },
        )

        const port = openstack.networking.getPortOutput(
          {
            deviceId: instance.id,
            networkId: network.network.id,
          },
          { parent: this },
        )

        new openstack.networking.FloatingIpAssociate(
          `${runnerName}-fip-assoc`,
          {
            floatingIp: fip.address,
            portId: port.id,
          },
          { parent: this },
        )

        floatingIpOutput = fip.address
      }

      this.nodes.push({
        name: runnerName,
        instanceId: instance.id,
        privateIp: instance.accessIpV4,
        dataVolumeId: dataVolume.id,
        volumeAttachmentId: volumeAttach.id,
        floatingIp: floatingIpOutput,
      })
    }

    this.registerOutputs({
      serverGroupId: this.serverGroup?.id,
      nodes: this.nodes,
    })
  }
}
