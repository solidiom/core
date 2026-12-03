import * as openstack from "@pulumi/openstack"
import * as pulumi from "@pulumi/pulumi"
import type { RunnerPoolConfig } from "./config.js"

/**
 * Provisions a hardened OpenStack Security Group (egress-only HTTPS/HTTP/DNS/NTP
 * by default, zero inbound traffic unless explicit SSH break-glass CIDRs are
 * provided) and an optional Nova SSH Keypair.
 */
export class RunnerSecurity extends pulumi.ComponentResource {
  public readonly securityGroup: openstack.networking.SecGroup
  public readonly keypair?: openstack.compute.Keypair

  constructor(name: string, cfg: RunnerPoolConfig, opts?: pulumi.ComponentResourceOptions) {
    super("solidiom:openstack:RunnerSecurity", name, {}, opts)

    this.securityGroup = new openstack.networking.SecGroup(
      `${cfg.namePrefix}-sg`,
      {
        name: `${cfg.namePrefix}-sg`,
        description:
          "Egress-only security group for solidiom/core GitHub Actions runners (no unsolicited ingress)",
        deleteDefaultRules: true,
      },
      { parent: this },
    )

    const egressRules: Array<{
      id: string
      protocol: string
      portMin: number
      portMax: number
      description: string
    }> = [
      {
        id: "egress-https",
        protocol: "tcp",
        portMin: 443,
        portMax: 443,
        description:
          "Outbound HTTPS (GitHub API, npmjs, container registries, Cloudflare, apt TLS)",
      },
      {
        id: "egress-http",
        protocol: "tcp",
        portMin: 80,
        portMax: 80,
        description: "Outbound HTTP (Ubuntu archive mirrors / CRL / OCSP)",
      },
      {
        id: "egress-dns-udp",
        protocol: "udp",
        portMin: 53,
        portMax: 53,
        description: "Outbound DNS (UDP)",
      },
      {
        id: "egress-dns-tcp",
        protocol: "tcp",
        portMin: 53,
        portMax: 53,
        description: "Outbound DNS (TCP)",
      },
      {
        id: "egress-ntp",
        protocol: "udp",
        portMin: 123,
        portMax: 123,
        description: "Outbound NTP time synchronization (required for GitHub App JWT validity)",
      },
    ]

    for (const rule of egressRules) {
      new openstack.networking.SecGroupRule(
        `${cfg.namePrefix}-${rule.id}`,
        {
          securityGroupId: this.securityGroup.id,
          direction: "egress",
          ethertype: "IPv4",
          protocol: rule.protocol,
          portRangeMin: rule.portMin,
          portRangeMax: rule.portMax,
          remoteIpPrefix: "0.0.0.0/0",
          description: rule.description,
        },
        { parent: this },
      )
    }

    cfg.sshAllowedCidrs.forEach((cidr, index) => {
      new openstack.networking.SecGroupRule(
        `${cfg.namePrefix}-ingress-ssh-${index + 1}`,
        {
          securityGroupId: this.securityGroup.id,
          direction: "ingress",
          ethertype: "IPv4",
          protocol: "tcp",
          portRangeMin: 22,
          portRangeMax: 22,
          remoteIpPrefix: cidr,
          description: `Break-glass admin SSH from ${cidr}`,
        },
        { parent: this },
      )
    })

    if (cfg.sshPublicKey) {
      this.keypair = new openstack.compute.Keypair(
        `${cfg.namePrefix}-keypair`,
        {
          name: `${cfg.namePrefix}-keypair`,
          publicKey: cfg.sshPublicKey,
        },
        { parent: this },
      )
    }

    this.registerOutputs({
      securityGroupId: this.securityGroup.id,
      securityGroupName: this.securityGroup.name,
      keypairName: this.keypair?.name,
    })
  }
}
