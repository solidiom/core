#!/usr/bin/env bash
# Native Podman shim for GitHub Actions `container:` jobs and container actions.
# Installed at /usr/local/bin/docker (ahead of /usr/bin/docker from podman-docker).
#
# actions/runner probes `docker version --format '{{.Server.APIVersion}}'` before
# starting job containers. Local `podman version` populates `.Client.APIVersion`
# rather than `.Server.APIVersion`, so we route Server-template queries through
# `podman --remote` (backed by the user's podman.socket) with a safe fallback to
# `.Client.APIVersion`. All other subcommands execute native Podman directly.

set -euo pipefail

if [[ "${1:-}" == "version" ]]; then
  for arg in "$@"; do
    if [[ "$arg" == *".Server."* ]]; then
      if [[ -n "${CONTAINER_HOST:-${DOCKER_HOST:-}}" ]]; then
        if out="$(CONTAINER_HOST="${CONTAINER_HOST:-${DOCKER_HOST}}" /usr/bin/podman --remote "$@" 2>/dev/null)" && [[ -n "$out" ]]; then
          printf '%s\n' "$out"
          exit 0
        fi
      fi
      # Fallback: map .Server.APIVersion / .Server.Version to .Client.*
      rewritten=()
      for item in "$@"; do
        rewritten+=("${item//.Server./.Client.}")
      done
      exec /usr/bin/podman "${rewritten[@]}"
    fi
  done
fi

exec /usr/bin/podman "$@"
