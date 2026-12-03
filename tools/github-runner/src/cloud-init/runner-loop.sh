#!/usr/bin/env bash
# Ephemeral runner wrapper executed by systemd as the unprivileged `runner` user.
# Consumes and immediately deletes the short-lived registration token minted by
# solidiom-runner-token.sh, configures a single-use `--ephemeral` runner, and
# runs one job before systemd recycles the unit cleanly.

set -euo pipefail

# shellcheck source=/dev/null
source /etc/github-runner/runner.env

TOKEN_FILE="/run/solidiom-runner/reg-token"
RUNNER_DIR="/opt/actions-runner"
WORK_DIR="/mnt/runner-data/work"

if [[ ! -r "${TOKEN_FILE}" ]]; then
  echo "error: registration token not found at ${TOKEN_FILE}" >&2
  exit 1
fi

reg_token="$(cat "${TOKEN_FILE}")"
rm -f "${TOKEN_FILE}"

# Ensure rootless Podman socket is reachable for job containers and Docker-API callers.
uid="$(id -u)"
export XDG_RUNTIME_DIR="/run/user/${uid}"
export DOCKER_HOST="unix://${XDG_RUNTIME_DIR}/podman/podman.sock"
export CONTAINER_HOST="${DOCKER_HOST}"
export AGENT_TOOLSDIRECTORY="/opt/hostedtoolcache"
export RUNNER_TOOL_CACHE="/opt/hostedtoolcache"
export PNPM_STORE_DIR="/mnt/runner-data/pnpm-store"
export NX_CACHE_DIRECTORY="/mnt/runner-data/nx-cache"
export BUN_INSTALL="/usr/local/bun"
export PATH="/usr/local/bin:/usr/local/bun/bin:${PATH}"
export ACTIONS_RUNNER_HOOK_JOB_STARTED="/usr/local/bin/solidiom-job-hooks.sh"
export ACTIONS_RUNNER_HOOK_JOB_COMPLETED="/usr/local/bin/solidiom-job-hooks.sh"

cd "${RUNNER_DIR}"

# Clear any leftover registration state from an interrupted prior process.
rm -f .runner .credentials .credentials_rsaparams .service

config_args=(
  --unattended
  --ephemeral
  --replace
  --disableupdate
  --url "${GITHUB_URL}"
  --token "${reg_token}"
  --name "${RUNNER_NAME}"
  --labels "${RUNNER_LABELS}"
  --work "${WORK_DIR}"
)

if [[ -n "${RUNNER_GROUP:-}" ]]; then
  config_args+=(--runnergroup "${RUNNER_GROUP}")
fi

./config.sh "${config_args[@]}"
unset reg_token config_args

exec ./run.sh
