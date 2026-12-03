#!/usr/bin/env bash
# GitHub Actions runner job lifecycle hook (ACTIONS_RUNNER_HOOK_JOB_STARTED /
# ACTIONS_RUNNER_HOOK_JOB_COMPLETED). Ensures clean isolation between ephemeral
# jobs while preserving warm pnpm, Nx, and Podman image caches on /mnt/runner-data.

set -euo pipefail

phase="${GITHUB_ACTION_PHASE:-${1:-completed}}"

# actions/runner sets GITHUB_JOB_STATUS only on post-job hook invocations, or we
# detect post-job safely by cleaning up residual containers and temp files when
# called after a job finishes. On pre-job we only ensure cache directories exist.
mkdir -p \
  /mnt/runner-data/work \
  /mnt/runner-data/pnpm-store \
  /mnt/runner-data/nx-cache \
  /mnt/runner-data/podman/storage \
  /mnt/runner-data/podman/tmp

if [[ -z "${GITHUB_JOB_STATUS:-}" && "${phase}" == "started" ]]; then
  exit 0
fi

# Remove any containers left behind by the completed job.
if command -v podman >/dev/null 2>&1; then
  podman rm -fa >/dev/null 2>&1 || true
  podman network prune -f >/dev/null 2>&1 || true
fi

# Clean per-job temporary directories while keeping warm repo caches intact.
rm -rf /mnt/runner-data/work/_temp/* 2>/dev/null || true

# Terminate stray local servers (Verdaccio offline smoke fixture or Astro preview)
# that might outlive a cancelled/failed step, without touching the runner itself.
for pattern in "verdaccio" "astro preview"; do
  pkill -u "$(id -un)" -f "${pattern}" >/dev/null 2>&1 || true
done
