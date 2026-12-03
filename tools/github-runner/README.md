# Solidiom OpenStack Self-Hosted GitHub Actions Runner (`tools/github-runner`)

Pulumi TypeScript infrastructure that deploys a pool of **Ubuntu 26.04 LTS** OpenStack virtual machines (`gp.0.8.16`: 8 vCPU, 16 GB RAM) running **ephemeral, native-Podman** GitHub Actions runners (`self-hosted-dfw-flex`) optimized for the `solidiom/core` monorepo.

## Architecture Highlights

- **Managed OpenStack Networking:** Provisions an isolated Neutron network (`10.42.0.0/24`), IPv4 subnet, SNAT-enabled router, and router interface attached to your cloud's external network.
- **Zero Inbound Attack Surface:** Security group deletes default rules, permits only outbound HTTPS (443), HTTP (80), DNS (53), and NTP (123), and assigns no Floating IPs by default. Optional break-glass SSH requires explicit `sshAllowedCidrs` + `sshPublicKey`.
- **GitHub App Ephemeral Auth:** A root-only `ExecStartPre=+` systemd helper (`/usr/local/sbin/solidiom-runner-token.sh`) signs an RS256 JWT with `/etc/github-runner/app-key.pem` (`0600 root:root`) and mints a 1-hour runner registration token for the unprivileged `runner` user (no `sudo`). The runner registers with `--ephemeral --disableupdate`, executes one job, scrubs `_work`, and recycles cleanly.
- **Native Rootless Podman:** Installs `podman`, `podman-docker`, user `podman.socket` (`/var/run/docker.sock` symlinked via `tmpfiles.d`), and `/usr/local/bin/docker` shim so GitHub Actions `container:` jobs (Playwright browser/a11y/visual/gate) and TruffleHog sibling containers run natively on the VM without a Docker daemon or runner-in-container `/__e` mount errors.
- **Solidiom Monorepo Warm Caches (120 GB Cinder SSD at `/mnt/runner-data`):**
  - Pre-populated `/opt/hostedtoolcache/node/` for Node `24.0.0`, `24.23.0`, and `26.14.0`
  - Pre-installed Corepack (`pnpm@10.34.5`, `yarn@1.22.22`), `bun@1.3.14`, and Google Chrome stable
  - Pre-pulled digest-pinned Playwright image (`mcr.microsoft.com/playwright:v1.63.0-noble@sha256:...`)
  - Persistent `PNPM_STORE_DIR` and `NX_CACHE_DIRECTORY` with a daily maintenance timer (`solidiom-runner-maintenance.timer`)
  - 4 GB `/dev/shm` + 4 GB swap safety buffer + `soft-anti-affinity` Nova ServerGroup

> **Security note (public repository):** Untrusted `pull_request` workflows must remain on `ubuntu-latest` (enforced by `tools/ci/validate-workflows.mjs`). Only trusted `push` to `main`, `workflow_dispatch`, and post-merge release workflows target `self-hosted-dfw-flex`.

## Prerequisites

1. **Pulumi CLI (`>= 3.150` recommended):** Check `pulumi version`; upgrade if running an older 3.x release.
2. **OpenStack credentials:** Configure `OS_CLOUD` via `~/.config/openstack/clouds.yaml` or export `OS_AUTH_URL`, `OS_USERNAME`, `OS_PASSWORD`, `OS_PROJECT_NAME`, etc.
3. **GitHub App:** Create a GitHub App installed on `solidiom/core` (or the `solidiom` org) with:
   - Repository permission: **Administration: Read & Write** (for `githubScope: repo`), or Organization permission: **Self-hosted runners: Read & Write** (for `githubScope: org`).
   - Record the **App ID**, **Installation ID**, and downloaded `.pem` private key.

## Quick Start (Local Pulumi State Backend)

`Pulumi.yaml` is pre-configured with `backend: url: file://./.pulumi-state` (gitignored).

```bash
cd tools/github-runner
pnpm install

# Initialize stack (uses local encrypted state in ./.pulumi-state)
export PULUMI_CONFIG_PASSPHRASE="choose-a-strong-passphrase"
pulumi stack init prod

# Configure OpenStack + GitHub App settings
pulumi config set externalNetworkName public          # your OpenStack external network
pulumi config set githubAppId 123456
pulumi config set githubAppInstallationId 12345678
pulumi config set --secret githubAppPrivateKey -- "$(cat /path/to/app.private-key.pem)"

# Optional overrides (defaults shown)
# pulumi config set runnerCount 2
# pulumi config set flavorName gp.0.8.16
# pulumi config set imageName "Ubuntu 26.04"
# pulumi config set volumeType ssd

# Preview and deploy
export OS_CLOUD=your-openstack-cloud
pulumi preview
pulumi up
```

## Verification & Operations

- **Unit & policy tests (offline):**
  ```bash
  cd tools/github-runner
  pnpm run typecheck
  pnpm test
  ```
- **Verify runners online:** Check GitHub → `solidiom/core` → **Settings → Actions → Runners**; each VM appears as `solidiom-gh-runner-01`, `solidiom-gh-runner-02`, ... with label `self-hosted-dfw-flex` and status **Idle** ~3–5 minutes after boot.
- **Scale the pool:** `pulumi config set runnerCount 4 && pulumi up`.
- **Rotate the GitHub App key:** Generate a new key in GitHub, run `pulumi config set --secret githubAppPrivateKey -- "$(cat new.pem)" && pulumi up`, verify new runners register, then revoke the old key.
- **Destroy the pool:** `pulumi destroy`.

## Keeping Versions Synchronized

`src/versions.ts` pins Node, pnpm, yarn, bun, Playwright, and `actions/runner`. `tests/version-sync.test.ts` fails if `tools/github-runner` drifts from root `package.json`, `.mise.toml`, or `.github/workflows/`.
