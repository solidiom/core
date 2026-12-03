#!/usr/bin/env bash
# First-boot provisioning script for solidiom/core OpenStack Ubuntu 26.04 runners.
# Configures Cinder data storage, native rootless Podman, Node 24/26 toolcache,
# pnpm/yarn/bun, Google Chrome, pinned Playwright image, and ephemeral systemd runner.

set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

STAMP_FILE="/var/lib/solidiom-runner-bootstrapped"
if [[ -f "${STAMP_FILE}" ]]; then
  echo "Runner already bootstrapped (${STAMP_FILE} exists)."
  exit 0
fi

# shellcheck source=/dev/null
source /etc/github-runner/runner.env

log() {
  printf '[solidiom-bootstrap] %s\n' "$*"
}

# ─── 1. Detect, format (if blank), and mount attached Cinder data volume ─────
log "Waiting for attached Cinder data volume..."
root_disk="$(lsblk -no PKNAME "$(findmnt -no SOURCE /)" | head -n1)"
data_dev=""
for _ in $(seq 1 30); do
  while read -r name type mountpoint; do
    if [[ "${type}" == "disk" && "${name}" != "${root_disk}" && -z "${mountpoint}" ]]; then
      if ! lsblk -no MOUNTPOINT "/dev/${name}" | grep -q '/'; then
        data_dev="/dev/${name}"
        break
      fi
    fi
  done < <(lsblk -nrpo KNAME,TYPE,MOUNTPOINT | sed 's|^/dev/||')
  if [[ -n "${data_dev}" ]]; then
    break
  fi
  sleep 2
done

mkdir -p /mnt/runner-data
if [[ -n "${data_dev}" ]]; then
  log "Found data volume at ${data_dev}"
  if ! blkid "${data_dev}" >/dev/null 2>&1; then
    mkfs.ext4 -F -L runner-data "${data_dev}"
  fi
  data_uuid="$(blkid -s UUID -o value "${data_dev}")"
  if ! grep -q "${data_uuid}" /etc/fstab; then
    printf 'UUID=%s /mnt/runner-data ext4 defaults,noatime,nofail 0 2\n' "${data_uuid}" >> /etc/fstab
  fi
  mountpoint -q /mnt/runner-data || mount /mnt/runner-data
else
  log "Warning: no separate Cinder volume detected; using root filesystem for /mnt/runner-data"
fi

# ─── 2. /dev/shm sizing (4G for Chromium/Playwright) + swap safety buffer ────
if ! grep -q '/dev/shm' /etc/fstab; then
  printf 'tmpfs /dev/shm tmpfs defaults,nosuid,nodev,size=4G 0 0\n' >> /etc/fstab
fi
mount -o remount,size=4G /dev/shm || true

if ! swapon --show | grep -q '.'; then
  swap_file="/mnt/runner-data/swapfile"
  if [[ ! -f "${swap_file}" ]]; then
    fallocate -l 4G "${swap_file}"
    chmod 0600 "${swap_file}"
    mkswap "${swap_file}"
  fi
  if ! grep -q "${swap_file}" /etc/fstab; then
    printf '%s none swap sw 0 0\n' "${swap_file}" >> /etc/fstab
  fi
  swapon "${swap_file}" || true
fi

# ─── 3. Kernel & journald tuning for a 148-project monorepo ──────────────────
cat >/etc/sysctl.d/99-solidiom-runner.conf <<'SYSCTL'
fs.inotify.max_user_watches = 524288
fs.inotify.max_user_instances = 1024
vm.max_map_count = 262144
vm.swappiness = 10
SYSCTL
sysctl --system >/dev/null

mkdir -p /etc/systemd/journald.conf.d
cat >/etc/systemd/journald.conf.d/99-solidiom-runner.conf <<'JOURNAL'
[Journal]
SystemMaxUse=1G
MaxRetentionSec=14day
JOURNAL
systemctl restart systemd-journald || true

# ─── 4. Base packages + Native Podman (Ubuntu 26.04) ─────────────────────────
log "Installing base toolchain and native Podman..."
apt-get update -y
apt-get install -y --no-install-recommends \
  build-essential \
  ca-certificates \
  curl \
  fonts-liberation \
  fonts-noto-color-emoji \
  fuse-overlayfs \
  git \
  gnupg \
  jq \
  openssl \
  passt \
  podman \
  podman-docker \
  slirp4netns \
  uidmap \
  unattended-upgrades \
  unzip \
  xz-utils \
  zstd

# Silence podman-docker stderr emulation message so actions parsing docker output succeed.
mkdir -p /etc/containers
touch /etc/containers/nodocker

# Enable automatic security patching.
dpkg-reconfigure -f noninteractive unattended-upgrades || true

# ─── 5. Google Chrome stable (for site-lighthouse / setup-chrome) ────────────
log "Installing Google Chrome stable..."
install -d -m 0755 /etc/apt/keyrings
curl -fsSL https://dl.google.com/linux/linux_signing_key.pub \
  | gpg --dearmor -o /etc/apt/keyrings/google-chrome.gpg
chmod 0644 /etc/apt/keyrings/google-chrome.gpg
cat >/etc/apt/sources.list.d/google-chrome.list <<'CHROME_REPO'
deb [arch=amd64 signed-by=/etc/apt/keyrings/google-chrome.gpg] https://dl.google.com/linux/chrome/deb/ stable main
CHROME_REPO
apt-get update -y
apt-get install -y --no-install-recommends google-chrome-stable

# ─── 6. Unprivileged `runner` user (zero sudo) + rootless Podman ─────────────
log "Creating unprivileged runner user and configuring rootless Podman..."
if ! id -u runner >/dev/null 2>&1; then
  useradd -m -s /bin/bash runner
fi

# Ensure subordinate UID/GID ranges exist for rootless Podman.
if ! grep -q '^runner:' /etc/subuid; then
  usermod --add-subuids 100000-165535 --add-subgids 100000-165535 runner
fi

runner_uid="$(id -u runner)"
loginctl enable-linger runner

mkdir -p \
  /mnt/runner-data/work \
  /mnt/runner-data/pnpm-store \
  /mnt/runner-data/nx-cache \
  /mnt/runner-data/podman/storage \
  /mnt/runner-data/podman/tmp \
  /home/runner/.config/containers
chown -R runner:runner /mnt/runner-data/work /mnt/runner-data/pnpm-store /mnt/runner-data/nx-cache /mnt/runner-data/podman

cat >/home/runner/.config/containers/storage.conf <<STORAGE_CONF
[storage]
driver = "overlay"
graphroot = "/mnt/runner-data/podman/storage"
runroot = "/run/user/${runner_uid}/containers"

[storage.options.overlay]
mount_program = "/usr/bin/fuse-overlayfs"
STORAGE_CONF

cat >/home/runner/.config/containers/containers.conf <<'CONTAINERS_CONF'
[containers]
log_size_max = 104857600
tz = "UTC"

[engine]
cgroup_manager = "systemd"
events_logger = "journald"
network_backend = "netavark"
CONTAINERS_CONF

chown -R runner:runner /home/runner/.config

# Start user systemd manager and rootless podman.socket.
systemctl start "user@${runner_uid}.service"
sudo -u runner XDG_RUNTIME_DIR="/run/user/${runner_uid}" \
  systemctl --user enable --now podman.socket

# Expose the rootless Podman socket at /var/run/docker.sock across reboots for
# actions that probe the default Docker socket path directly.
cat >/etc/tmpfiles.d/solidiom-podman.conf <<TMPFILES
L+ /var/run/docker.sock - - - - /run/user/${runner_uid}/podman/podman.sock
TMPFILES
systemd-tmpfiles --create /etc/tmpfiles.d/solidiom-podman.conf

# Pre-pull the digest-pinned Playwright image into runner's Podman storage.
log "Pre-pulling pinned Playwright image (${PLAYWRIGHT_IMAGE})..."
sudo -u runner \
  HOME=/home/runner \
  XDG_RUNTIME_DIR="/run/user/${runner_uid}" \
  TMPDIR=/mnt/runner-data/podman/tmp \
  podman pull "${PLAYWRIGHT_IMAGE}"

# ─── 7. Pre-warm /opt/hostedtoolcache/node for Node 24 & 26 ──────────────────
log "Populating Node.js hostedtoolcache (${NODE_TOOLCACHE_VERSIONS})..."
mkdir -p /opt/hostedtoolcache/node
for node_ver in ${NODE_TOOLCACHE_VERSIONS}; do
  dest="/opt/hostedtoolcache/node/${node_ver}/x64"
  if [[ -f "${dest}.complete" ]]; then
    continue
  fi
  tarball="node-v${node_ver}-linux-x64.tar.xz"
  tmp_dir="$(mktemp -d)"
  curl -fsSL "https://nodejs.org/dist/v${node_ver}/SHASUMS256.txt" -o "${tmp_dir}/SHASUMS256.txt"
  curl -fsSL "https://nodejs.org/dist/v${node_ver}/${tarball}" -o "${tmp_dir}/${tarball}"
  (cd "${tmp_dir}" && grep "  ${tarball}\$" SHASUMS256.txt | sha256sum -c -)
  mkdir -p "${dest}"
  tar -xJf "${tmp_dir}/${tarball}" -C "${dest}" --strip-components=1
  touch "${dest}.complete"
  rm -rf "${tmp_dir}"
done
chown -R runner:runner /opt/hostedtoolcache

# Symlink default Node 24 onto /usr/local/bin and pre-activate pnpm + yarn via Corepack.
default_node_bin="/opt/hostedtoolcache/node/${NODE_DEFAULT_VERSION}/x64/bin"
ln -sf "${default_node_bin}/node" /usr/local/bin/node
ln -sf "${default_node_bin}/npm" /usr/local/bin/npm
ln -sf "${default_node_bin}/npx" /usr/local/bin/npx
if [[ ! -x "${default_node_bin}/corepack" ]]; then
  "${default_node_bin}/npm" install -g corepack
fi
ln -sf "${default_node_bin}/corepack" /usr/local/bin/corepack
corepack enable --install-directory /usr/local/bin
corepack prepare "pnpm@${PNPM_VERSION}" --activate
corepack prepare "yarn@${YARN_VERSION}" --activate

# ─── 8. Pre-install pinned Bun (for cli-smoke-create matrix) ─────────────────
log "Installing Bun ${BUN_VERSION}..."
export BUN_INSTALL="/usr/local/bun"
mkdir -p "${BUN_INSTALL}"
curl -fsSL https://bun.sh/install | bash -s "bun-v${BUN_VERSION}"
ln -sf "${BUN_INSTALL}/bin/bun" /usr/local/bin/bun
ln -sf "${BUN_INSTALL}/bin/bunx" /usr/local/bin/bunx

# ─── 9. Install and verify pinned GitHub Actions runner ──────────────────────
log "Installing GitHub Actions runner v${ACTIONS_RUNNER_VERSION}..."
mkdir -p /opt/actions-runner
runner_tar="/tmp/actions-runner-linux-x64-${ACTIONS_RUNNER_VERSION}.tar.gz"
curl -fsSL \
  "https://github.com/actions/runner/releases/download/v${ACTIONS_RUNNER_VERSION}/actions-runner-linux-x64-${ACTIONS_RUNNER_VERSION}.tar.gz" \
  -o "${runner_tar}"
printf '%s  %s\n' "${ACTIONS_RUNNER_SHA256}" "${runner_tar}" | sha256sum -c -
tar -xzf "${runner_tar}" -C /opt/actions-runner
rm -f "${runner_tar}"
/opt/actions-runner/bin/installdependencies.sh || true
chown -R runner:runner /opt/actions-runner

# ─── 10. Install systemd units for ephemeral runner + daily maintenance ──────
cat >/etc/systemd/system/solidiom-runner.service <<SERVICE
[Unit]
Description=Solidiom Ephemeral GitHub Actions Runner (Native Podman)
After=network-online.target user@${runner_uid}.service
Wants=network-online.target user@${runner_uid}.service

[Service]
Type=simple
User=runner
Group=runner
WorkingDirectory=/opt/actions-runner
RuntimeDirectory=solidiom-runner
RuntimeDirectoryMode=0750
ExecStartPre=+/usr/local/sbin/solidiom-runner-token.sh
ExecStart=/usr/local/bin/solidiom-runner-loop.sh
Restart=always
RestartSec=5
KillMode=control-group
TimeoutStopSec=60
# Note: NoNewPrivileges is intentionally omitted so rootless Podman can invoke
# setuid/cap_setuid newuidmap/newgidmap for container user namespaces.
LimitNOFILE=65536

[Install]
WantedBy=multi-user.target
SERVICE

cat >/etc/systemd/system/solidiom-runner-maintenance.service <<'MAINT_SVC'
[Unit]
Description=Solidiom GitHub Runner Daily Cache & Podman Maintenance
After=network-online.target

[Service]
Type=oneshot
ExecStart=/usr/local/sbin/solidiom-runner-maintenance.sh
MAINT_SVC

cat >/etc/systemd/system/solidiom-runner-maintenance.timer <<'MAINT_TMR'
[Unit]
Description=Run Solidiom GitHub Runner Maintenance Daily at 03:30 UTC

[Timer]
OnCalendar=*-*-* 03:30:00 UTC
RandomizedDelaySec=15m
Persistent=true

[Install]
WantedBy=timers.target
MAINT_TMR

systemctl daemon-reload
systemctl enable --now solidiom-runner-maintenance.timer
systemctl enable --now solidiom-runner.service

touch "${STAMP_FILE}"
log "Bootstrap complete."
