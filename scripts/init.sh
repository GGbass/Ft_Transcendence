#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="$ROOT_DIR/.env"
SETUP_SCRIPT="$ROOT_DIR/scripts/setup-env.sh"

if ! command -v docker >/dev/null 2>&1; then
  printf 'Error: Docker no está instalado o no está disponible en PATH.\n' >&2
  exit 1
fi

if ! docker-compose version >/dev/null 2>&1; then
  printf 'Error: Docker Compose no está disponible.\n' >&2
  exit 1
fi

if [[ ! -f "$ENV_FILE" ]]; then
  bash "$SETUP_SCRIPT"
else
  printf 'Usando el .env existente.\n'
fi

cd "$ROOT_DIR"
docker-compose config --quiet
docker-compose up -d --build

printf 'Servicios iniciados. Accede a https://localhost:8443\n'
