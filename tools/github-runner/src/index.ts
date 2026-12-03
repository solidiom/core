import * as pulumi from "@pulumi/pulumi"
import { loadConfig } from "./config.js"
import { ManagedRunnerNetwork } from "./network.js"
import { RunnerPool } from "./runner-pool.js"
import { RunnerSecurity } from "./security.js"
import { RUNNER_VERSIONS } from "./versions.js"

const config = loadConfig()
const stackName = pulumi.getStack()

const network = new ManagedRunnerNetwork(`${config.namePrefix}-network`, config)
const security = new RunnerSecurity(`${config.namePrefix}-security`, config)
const pool = new RunnerPool(`${config.namePrefix}-pool`, {
  config,
  network,
  security,
  stackName,
})

export const networkId = network.network.id
export const subnetId = network.subnet.id
export const routerId = network.router.id
export const securityGroupId = security.securityGroup.id
export const serverGroupId = pool.serverGroup?.id
export const runnerLabels = config.runnerLabels
export const runnerFlavor = config.flavorName
export const runnerImage = config.imageId ?? config.imageName
export const pinnedVersions = RUNNER_VERSIONS
export const runners = pool.nodes.map((node) => ({
  name: node.name,
  instanceId: node.instanceId,
  privateIp: node.privateIp,
  dataVolumeId: node.dataVolumeId,
  floatingIp: node.floatingIp,
}))
