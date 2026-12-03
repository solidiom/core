import * as openstack from "@pulumi/openstack"
import * as pulumi from "@pulumi/pulumi"
import type { RunnerPoolConfig } from "./config.js"

export interface ManagedNetworkOutputs {
  networkId: pulumi.Output<string>
  subnetId: pulumi.Output<string>
  routerId: pulumi.Output<string>
  routerInterface: openstack.networking.RouterInterface
  externalNetworkName: pulumi.Output<string>
}

/**
 * Provisions a dedicated, isolated OpenStack Neutron network, IPv4 subnet,
 * SNAT-enabled router, and router interface connected to the cloud's external
 * network for outbound-only runner internet access.
 */
export class ManagedRunnerNetwork extends pulumi.ComponentResource {
  public readonly network: openstack.networking.Network
  public readonly subnet: openstack.networking.Subnet
  public readonly router: openstack.networking.Router
  public readonly routerInterface: openstack.networking.RouterInterface
  public readonly externalNetworkId: pulumi.Output<string>
  public readonly externalNetworkName: pulumi.Output<string>

  constructor(name: string, cfg: RunnerPoolConfig, opts?: pulumi.ComponentResourceOptions) {
    super("solidiom:openstack:ManagedRunnerNetwork", name, {}, opts)

    const externalNetwork = cfg.externalNetworkId
      ? openstack.networking.getNetworkOutput(
          { networkId: cfg.externalNetworkId },
          { parent: this },
        )
      : openstack.networking.getNetworkOutput({ name: cfg.externalNetworkName! }, { parent: this })

    this.externalNetworkId = externalNetwork.id
    this.externalNetworkName = externalNetwork.apply(
      (net) => net.name ?? cfg.externalNetworkName ?? "",
    )

    this.network = new openstack.networking.Network(
      `${cfg.namePrefix}-net`,
      {
        name: `${cfg.namePrefix}-net`,
        adminStateUp: true,
        description: "Managed private network for solidiom/core self-hosted GitHub Actions runners",
      },
      { parent: this },
    )

    this.subnet = new openstack.networking.Subnet(
      `${cfg.namePrefix}-subnet`,
      {
        name: `${cfg.namePrefix}-subnet`,
        networkId: this.network.id,
        cidr: cfg.subnetCidr,
        ipVersion: 4,
        enableDhcp: true,
        dnsNameservers: cfg.dnsNameservers,
        description: "Private IPv4 subnet for solidiom/core GitHub Actions runner VMs",
      },
      { parent: this },
    )

    this.router = new openstack.networking.Router(
      `${cfg.namePrefix}-router`,
      {
        name: `${cfg.namePrefix}-router`,
        adminStateUp: true,
        externalNetworkId: this.externalNetworkId,
        enableSnat: true,
        description: "Managed SNAT router providing outbound HTTPS egress for GitHub runners",
      },
      { parent: this },
    )

    this.routerInterface = new openstack.networking.RouterInterface(
      `${cfg.namePrefix}-router-iface`,
      {
        routerId: this.router.id,
        subnetId: this.subnet.id,
      },
      { parent: this },
    )

    this.registerOutputs({
      networkId: this.network.id,
      subnetId: this.subnet.id,
      routerId: this.router.id,
    })
  }
}
