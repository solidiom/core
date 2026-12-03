#!/usr/bin/env bash
# Root-only pre-start helper (invoked via systemd ExecStartPre=+).
# Signs a short-lived GitHub App JWT using /etc/github-runner/app-key.pem
# (0600 root:root), exchanges it for an installation token, mints a 1-hour
# GitHub Actions runner registration token, and writes it to a runner-readable
# tmpfs file (/run/solidiom-runner/reg-token). The unprivileged `runner` user
# never has access to the GitHub App private key.

set -euo pipefail
umask 077

# shellcheck source=/dev/null
source /etc/github-runner/runner.env

KEY_FILE="/etc/github-runner/app-key.pem"
OUT_DIR="/run/solidiom-runner"
OUT_FILE="${OUT_DIR}/reg-token"

if [[ ! -r "${KEY_FILE}" ]]; then
  echo "error: GitHub App private key missing at ${KEY_FILE}" >&2
  exit 1
fi

b64url() {
  openssl base64 -e -A | tr '+/' '-_' | tr -d '='
}

now="$(date +%s)"
iat="$((now - 60))"
exp="$((now + 540))"

header="$(printf '{"alg":"RS256","typ":"JWT"}' | b64url)"
payload="$(printf '{"iat":%d,"exp":%d,"iss":"%s"}' "${iat}" "${exp}" "${GITHUB_APP_ID}" | b64url)"
unsigned="${header}.${payload}"
signature="$(printf '%s' "${unsigned}" | openssl dgst -sha256 -sign "${KEY_FILE}" | b64url)"
jwt="${unsigned}.${signature}"

install_resp="$(curl -fsSL -X POST \
  -H "Accept: application/vnd.github+json" \
  -H "Authorization: Bearer ${jwt}" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  "https://api.github.com/app/installations/${GITHUB_APP_INSTALLATION_ID}/access_tokens")"

install_token="$(printf '%s' "${install_resp}" | jq -er '.token')"

if [[ "${GITHUB_SCOPE}" == "org" ]]; then
  reg_endpoint="https://api.github.com/orgs/${GITHUB_OWNER}/actions/runners/registration-token"
else
  reg_endpoint="https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/actions/runners/registration-token"
fi

reg_resp="$(curl -fsSL -X POST \
  -H "Accept: application/vnd.github+json" \
  -H "Authorization: Bearer ${install_token}" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  "${reg_endpoint}")"

reg_token="$(printf '%s' "${reg_resp}" | jq -er '.token')"

install -d -m 0750 -o root -g runner "${OUT_DIR}"
tmp_file="$(mktemp "${OUT_DIR}/.reg-token.XXXXXX")"
printf '%s' "${reg_token}" > "${tmp_file}"
chown runner:runner "${tmp_file}"
chmod 0600 "${tmp_file}"
mv -f "${tmp_file}" "${OUT_FILE}"
