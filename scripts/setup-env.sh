#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="$ROOT_DIR/.env"

if [[ -e "$ENV_FILE" ]]; then
  printf 'Error: %s already exists. It will not be overwritten.\n' "$ENV_FILE" >&2
  printf 'To regenerate it, remove the file manually and run the script again.\n' >&2
  exit 1
fi

require_command() {
  if ! command -v "$1" >/dev/null 2>&1; then
    printf 'Error: required command is missing: %s\n' "$1" >&2
    exit 1
  fi
}

require_command openssl

random_secret() {
  openssl rand -hex 24
}

detect_machine_ip() {
  local ip

  if command -v hostname >/dev/null 2>&1; then
    for ip in $(hostname -I 2>/dev/null || true); do
      if [[ "$ip" =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}$ ]] && [[ "$ip" != "127.0.0.1" ]]; then
        printf '%s\n' "$ip"
        return 0
      fi
    done
  fi

  if command -v ip >/dev/null 2>&1; then
    ip=$(ip route get 1.1.1.1 2>/dev/null | awk '{print $7; exit}' || true)
    if [[ -n "$ip" ]] && [[ "$ip" != "127.0.0.1" ]]; then
      printf '%s\n' "$ip"
      return 0
    fi
  fi

  printf '%s\n' "localhost"
}

app_key="base64:$(openssl rand -base64 32 | tr -d '\n')"
mysql_password="$(random_secret)"
mysql_root_password="$(random_secret)"
grafana_password="$(random_secret)"
machine_ip="$(detect_machine_ip)"
app_url="https://${machine_ip}:8443"
redirect_uri="https://${machine_ip}:8443/auth/github/callback"
sanctum_domains="localhost:8443,127.0.0.1:8443,localhost,127.0.0.1,${machine_ip},${machine_ip}:8443"

umask 077
cat > "$ENV_FILE" <<EOF
APP_ENV=local
APP_KEY=$app_key
APP_DEBUG=false
APP_URL=$app_url

MYSQL_DATABASE=transcendence
MYSQL_USER=transcendence
MYSQL_PASSWORD=$mysql_password
MYSQL_ROOT_PASSWORD=$mysql_root_password

SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax
SANCTUM_STATEFUL_DOMAINS=$sanctum_domains

GF_SECURITY_ADMIN_USER=admin
GF_SECURITY_ADMIN_PASSWORD=$grafana_password

GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GITHUB_REDIRECT_URI=$redirect_uri
EOF

printf 'Created %s with private permissions.\n' "$ENV_FILE"
printf 'If you use GitHub OAuth, fill in GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET.\n'
