#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="$ROOT_DIR/.env"
SETUP_SCRIPT="$ROOT_DIR/scripts/setup-env.sh"

if ! command -v docker >/dev/null 2>&1; then
  printf 'Error: Docker is not installed or is not available in PATH.\n' >&2
  exit 1
fi

if ! docker-compose version >/dev/null 2>&1; then
  printf 'Error: Docker Compose is not available.\n' >&2
  exit 1
fi

if [[ ! -f "$ENV_FILE" ]]; then
  bash "$SETUP_SCRIPT"
else
  printf 'Using the existing .env file.\n'
fi

cd "$ROOT_DIR"
docker-compose config --quiet
docker-compose up -d --build

printf 'Services started. Access https://localhost:8443\n'
