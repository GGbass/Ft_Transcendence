#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="$ROOT_DIR/.env"

if [[ -e "$ENV_FILE" ]]; then
  printf 'Error: %s ya existe. No se sobrescribirá.\n' "$ENV_FILE" >&2
  printf 'Si quieres regenerarlo, elimina el archivo manualmente y vuelve a ejecutar el script.\n' >&2
  exit 1
fi

require_command() {
  if ! command -v "$1" >/dev/null 2>&1; then
    printf 'Error: falta el comando requerido: %s\n' "$1" >&2
    exit 1
  fi
}

require_command openssl

random_secret() {
  openssl rand -hex 24
}

app_key="base64:$(openssl rand -base64 32 | tr -d '\n')"
mysql_password="$(random_secret)"
mysql_root_password="$(random_secret)"
grafana_password="$(random_secret)"

umask 077
cat > "$ENV_FILE" <<EOF
APP_ENV=local
APP_KEY=$app_key
APP_DEBUG=false
APP_URL=https://localhost:8443

MYSQL_DATABASE=transcendence
MYSQL_USER=transcendence
MYSQL_PASSWORD=$mysql_password
MYSQL_ROOT_PASSWORD=$mysql_root_password

SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax
SANCTUM_STATEFUL_DOMAINS=localhost,127.0.0.1

GF_SECURITY_ADMIN_USER=admin
GF_SECURITY_ADMIN_PASSWORD=$grafana_password

# Optional GitHub OAuth configuration.
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GITHUB_REDIRECT_URI=https://localhost:8443/auth/github/callback
EOF

printf 'Creado %s con permisos privados.\n' "$ENV_FILE"
printf 'Si usas GitHub OAuth, completa GITHUB_CLIENT_ID y GITHUB_CLIENT_SECRET.\n'
