#!/bin/bash
set -eo pipefail

if [ -z "$1" ]; then
    echo "Usage: $0 <path_to_backup_file.sql.gz>"
    ls -lh backups/*.sql.gz 2>/dev/null || true
    exit 1
fi

BACKUP_FILE="$1"

if [ ! -f "${BACKUP_FILE}" ]; then
    echo "Error: File not found: ${BACKUP_FILE}"
    exit 1
fi

read -p "Overwrite database 'transcendence'? (y/N): " CONFIRM
if [[ "${CONFIRM}" != "y" && "${CONFIRM}" != "Y" ]]; then
    echo "Restore aborted"
    exit 0
fi

docker compose exec -T postgres psql -U postgres -d postgres -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'transcendence' AND pid <> pg_backend_pid();" > /dev/null
docker compose exec -T postgres psql -U postgres -d postgres -c "DROP DATABASE IF EXISTS transcendence;"
docker compose exec -T postgres psql -U postgres -d postgres -c "CREATE DATABASE transcendence;"

gunzip -c "${BACKUP_FILE}" | docker compose exec -T postgres psql -U postgres -d transcendence > /dev/null

echo "Database restored from ${BACKUP_FILE}"
