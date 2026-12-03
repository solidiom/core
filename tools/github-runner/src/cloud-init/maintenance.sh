#!/usr/bin/env bash
# Daily maintenance script run by solidiom-runner-maintenance.timer.
# Keeps Cinder volume (/mnt/runner-data) bounded without evicting the pinned
# Playwright container image or active build caches.

set -euo pipefail

# shellcheck source=/dev/null
source /etc/github-runner/runner.env

dir_size_gb() {
  local target="$1"
  if [[ ! -d "${target}" ]]; then
    echo 0
    return
  fi
  du -sBG "${target}" 2>/dev/null | awk '{gsub(/G/, "", $1); print $1 + 0}'
}

run_as_runner() {
  local runner_uid
  runner_uid="$(id -u runner)"
  sudo -u runner --preserve-env=PLAYWRIGHT_IMAGE,PNPM_STORE_DIR,NX_CACHE_DIRECTORY \
    env \
    HOME=/home/runner \
    XDG_RUNTIME_DIR="/run/user/${runner_uid}" \
    DOCKER_HOST="unix:///run/user/${runner_uid}/podman/podman.sock" \
    CONTAINER_HOST="unix:///run/user/${runner_uid}/podman/podman.sock" \
    "$@"
}

export PLAYWRIGHT_IMAGE
export PNPM_STORE_DIR="/mnt/runner-data/pnpm-store"
export NX_CACHE_DIRECTORY="/mnt/runner-data/nx-cache"

# 1. Prune unused Podman artifacts older than 48h, then verify pinned Playwright image remains warm.
run_as_runner bash -lc '
  set -euo pipefail
  podman container prune -f --filter "until=24h" >/dev/null 2>&1 || true
  podman network prune -f >/dev/null 2>&1 || true
  podman image prune -f --filter "until=48h" >/dev/null 2>&1 || true
  if ! podman image exists "${PLAYWRIGHT_IMAGE}"; then
    podman pull "${PLAYWRIGHT_IMAGE}" >/dev/null
  fi
'

# 2. Prune pnpm store when exceeding configured budget.
pnpm_gb="$(dir_size_gb "${PNPM_STORE_DIR}")"
if (( pnpm_gb > PNPM_STORE_MAX_GB )); then
  run_as_runner bash -lc '
    export PATH="/opt/hostedtoolcache/node/'"${NODE_DEFAULT_VERSION}"'/x64/bin:/usr/local/bin:$PATH"
    pnpm store prune >/dev/null 2>&1 || true
  '
fi

# 3. Trim oldest Nx cache entries when exceeding configured budget.
nx_gb="$(dir_size_gb "${NX_CACHE_DIRECTORY}")"
if (( nx_gb > NX_CACHE_MAX_GB )); then
  find "${NX_CACHE_DIRECTORY}" -mindepth 1 -mtime +7 -delete 2>/dev/null || true
  nx_gb="$(dir_size_gb "${NX_CACHE_DIRECTORY}")"
  if (( nx_gb > NX_CACHE_MAX_GB )); then
    find "${NX_CACHE_DIRECTORY}" -mindepth 1 -mtime +2 -delete 2>/dev/null || true
  fi
fi

# 4. Clean stale runner temp files older than 24 hours.
find /tmp -user runner -mmin +1440 -delete 2>/dev/null || true
