#!/usr/bin/env bash

set -euo pipefail

readonly SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly PROJECT_ROOT="$(cd -- "${SCRIPT_DIR}/../.." && pwd)"
readonly COMPOSE_FILE="${PROJECT_ROOT}/docker-compose.yml"
readonly HEALTH_TIMEOUT_SECONDS="${HEALTH_TIMEOUT_SECONDS:-180}"

cd "${PROJECT_ROOT}"

if ! command -v docker >/dev/null 2>&1; then
    printf 'Error: docker is required but was not found in PATH.\n' >&2
    exit 1
fi

if ! docker compose version >/dev/null 2>&1; then
    printf 'Error: Docker Compose is required but is not available.\n' >&2
    exit 1
fi

printf '%s\n' 'Validating Docker Compose configuration...'
docker compose -f "${COMPOSE_FILE}" config --quiet

printf '%s\n' 'Building service images...'
docker compose -f "${COMPOSE_FILE}" build

printf '%s\n' 'Starting services...'
docker compose -f "${COMPOSE_FILE}" up -d

readonly healthcheck_services=(
    mysql
    auth-service
    frontend
    game-service
    game-client
    nginx
    prometheus
    grafana
)

printf 'Waiting for healthchecks'
deadline=$((SECONDS + HEALTH_TIMEOUT_SECONDS))

while (( SECONDS < deadline )); do
    all_healthy=true
    has_failed=false

    for service in "${healthcheck_services[@]}"; do
        container_id="$(docker compose -f "${COMPOSE_FILE}" ps -q "${service}")"

        if [[ -z "${container_id}" ]]; then
            all_healthy=false
            continue
        fi

        status="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}no-healthcheck{{end}}' "${container_id}")"

        case "${status}" in
            healthy|no-healthcheck)
                ;;
            unhealthy)
                has_failed=true
                ;;
            *)
                all_healthy=false
                ;;
        esac
    done

    if [[ "${has_failed}" == true ]]; then
        printf '\nError: at least one service reported an unhealthy healthcheck.\n' >&2
        docker compose -f "${COMPOSE_FILE}" ps
        exit 1
    fi

    if [[ "${all_healthy}" == true ]]; then
        printf ' ready\n'
        docker compose -f "${COMPOSE_FILE}" ps
        exit 0
    fi

    printf '.'
    sleep 3
done

printf '\nError: services did not become healthy within %s seconds.\n' "${HEALTH_TIMEOUT_SECONDS}" >&2
docker compose -f "${COMPOSE_FILE}" ps
exit 1
